"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Upload, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import RecordingTimer from "./RecordingTimer";

type RecordingState = "idle" | "recording" | "uploading" | "analyzing" | "done" | "error";

const MIN_DURATION = 10;
const MAX_DURATION = 20;

interface VoiceRecorderProps {
  scriptText: string;
  onComplete?: (sessionId: string, score: number) => void;
}

export default function VoiceRecorder({ scriptText, onComplete }: VoiceRecorderProps) {
  const { user } = useAuthStore();
  const [state, setState] = useState<RecordingState>("idle");
  const [error, setError] = useState("");
  const [duration, setDuration] = useState(0);
  const [result, setResult] = useState<{ sessionId: string; score: number } | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number>(0);

  const drawWaveform = useCallback(() => {
    const canvas = waveCanvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);

      ctx.fillStyle = "rgba(18, 18, 42, 0.3)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = "#8b5cf6";
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();
  }, []);

  const startRecording = async () => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Set up analyser for waveform
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        audioCtx.close();
        cancelAnimationFrame(animFrameRef.current);
      };

      mediaRecorder.start(250);
      setState("recording");
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration((prev) => {
          const next = prev + 1;
          if (next >= MAX_DURATION) {
            stopRecording();
          }
          return next;
        });
      }, 1000);

      drawWaveform();
    } catch {
      setError("Microphone access denied. Please allow access and try again.");
    }
  };

  const stopRecording = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    cancelAnimationFrame(animFrameRef.current);

    if (duration < MIN_DURATION) {
      setError(`Recording too short. Minimum ${MIN_DURATION} seconds required.`);
      mediaRecorderRef.current?.stop();
      setState("idle");
      return;
    }

    setState("uploading");

    mediaRecorderRef.current?.stop();

    // Wait for data
    await new Promise((r) => setTimeout(r, 500));

    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    const formData = new FormData();
    formData.append("audio_file", blob, "recording.webm");
    formData.append("patient_id", user?.user_id || "");
    formData.append("script_used", scriptText);

    try {
      setState("analyzing");
      const res = await api.post("/recording/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const sessionId = res.data.session_id;

      // Poll for analysis result
      let attempts = 0;
      let score = 0;
      while (attempts < 15) {
        await new Promise((r) => setTimeout(r, 2000));
        try {
          const sessionRes = await api.get(`/recording/session/${sessionId}`);
          if (sessionRes.data.health_score !== null && sessionRes.data.health_score !== undefined) {
            score = sessionRes.data.health_score;
            break;
          }
        } catch {
          // ignore and retry
        }
        attempts++;
      }

      setResult({ sessionId, score });
      setState("done");
      onComplete?.(sessionId, score);
    } catch {
      setError("Upload failed. Please try again.");
      setState("error");
    }
  }, [duration, user, scriptText, onComplete]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setState("uploading");
    setError("");

    const formData = new FormData();
    formData.append("audio_file", file);
    formData.append("patient_id", user?.user_id || "");
    formData.append("script_used", scriptText);

    try {
      setState("analyzing");
      const res = await api.post("/recording/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult({ sessionId: res.data.session_id, score: 0 });
      setState("done");
    } catch {
      setError("Upload failed.");
      setState("error");
    }
  };

  const reset = () => {
    setState("idle");
    setResult(null);
    setDuration(0);
    setError("");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <div className="glass-card p-6 md:p-8">
      <AnimatePresence mode="wait">
        {state === "idle" && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-6">
            <button
              onClick={startRecording}
              className="w-28 h-28 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-violet-500/30 pulse-glow"
            >
              <Mic className="w-12 h-12 text-white" />
            </button>
            <p className="text-sm text-[var(--muted)]">Tap to start recording ({MIN_DURATION}–{MAX_DURATION}s)</p>

            <label className="btn-secondary cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Audio File
              <input type="file" accept="audio/*" onChange={handleFileUpload} className="sr-only" />
            </label>
          </motion.div>
        )}

        {state === "recording" && (
          <motion.div key="recording" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-6">
            <canvas ref={waveCanvasRef} width={300} height={80} className="w-full rounded-lg" />

            <RecordingTimer duration={duration} max={MAX_DURATION} />

            <button
              onClick={stopRecording}
              disabled={duration < MIN_DURATION}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                duration < MIN_DURATION
                  ? "bg-[var(--hover)] text-[var(--muted)]"
                  : "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30"
              }`}
            >
              <Square className="w-8 h-8" />
            </button>

            <p className="text-xs text-[var(--muted)]">
              {duration < MIN_DURATION ? `Keep reading for ${MIN_DURATION - duration}s more` : "Tap to stop"}
            </p>
          </motion.div>
        )}

        {(state === "uploading" || state === "analyzing") && (
          <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-4 py-8">
            <Loader2 className="w-12 h-12 text-violet-400 animate-spin" />
            <p className="text-sm font-medium">
              {state === "uploading" ? "Uploading recording..." : "Analyzing voice biomarkers..."}
            </p>
            <p className="text-xs text-[var(--muted)]">This may take a moment</p>
          </motion.div>
        )}

        {state === "done" && result && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4 py-8">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="text-lg font-bold">Recording Complete!</h3>
            {result.score > 0 && (
              <p className="text-3xl font-bold gradient-text">{result.score}/100</p>
            )}
            <button onClick={reset} className="btn-primary mt-2">Record Again</button>
          </motion.div>
        )}

        {state === "error" && (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 py-8">
            <AlertCircle className="w-12 h-12 text-red-400" />
            <p className="text-sm text-red-400">{error}</p>
            <button onClick={reset} className="btn-primary">Try Again</button>
          </motion.div>
        )}
      </AnimatePresence>

      {error && state === "idle" && (
        <p className="text-sm text-red-400 text-center mt-4">{error}</p>
      )}
    </div>
  );
}
