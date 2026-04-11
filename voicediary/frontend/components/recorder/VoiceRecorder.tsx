"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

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

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 3;
      ctx.strokeStyle = "#90009f"; // var(--primary)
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

      // Need a small delay for canvas to render before drawing
      setTimeout(drawWaveform, 100);
    } catch {
      setError("Microphone access denied. Please allow it to record your voice sample.");
      setState("error");
    }
  };

  const stopRecording = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    cancelAnimationFrame(animFrameRef.current);

    if (duration < MIN_DURATION) {
      setError(`Your recording is too short. At least ${MIN_DURATION} seconds are required for adequate analysis. `);
      mediaRecorderRef.current?.stop();
      setState("error");
      return;
    }

    setState("uploading");

    mediaRecorderRef.current?.stop();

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
          // ignore tracking failure
        }
        attempts++;
      }

      setResult({ sessionId, score });
      setState("done");
      onComplete?.(sessionId, score);
    } catch {
      setError("We encountered an error uploading your voice sample. Please try again.");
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
      setError("File upload failed.");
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
    <div className="glass-card p-6 md:p-10 relative overflow-hidden text-center min-h-[300px] flex flex-col justify-center items-center rounded-[2rem]">
      {state === "idle" && (
        <div className="animate-fade-in-up flex flex-col items-center">
          <button
            onClick={startRecording}
            className="w-32 h-32 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-container)] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl shadow-[var(--primary)]/30 pulse-glow mb-6"
          >
            <span className="material-symbols-outlined text-white text-[64px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              mic
            </span>
          </button>
          
          <h3 className="font-headline font-bold text-xl text-[var(--on-surface)] mb-2">Tap to Start</h3>
          <p className="text-sm font-body text-[var(--on-surface-variant)] mb-8">
            Please record for {MIN_DURATION}–{MAX_DURATION} seconds
          </p>

          <label className="cursor-pointer flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--surface-container-low)] hover:bg-[var(--surface-container-high)] text-[var(--primary)] font-label font-bold tracking-widest text-xs uppercase transition-all shadow-sm">
            <span className="material-symbols-outlined text-[18px]">upload</span>
            Upload Audio File
            <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      )}

      {state === "recording" && (
        <div className="animate-fade-in-up flex flex-col items-center w-full">
          <div className="w-full max-w-sm h-32 bg-[var(--surface-container-lowest)] rounded-2xl p-4 shadow-inner mb-8 flex items-center justify-center relative">
            <canvas ref={waveCanvasRef} className="w-full h-full" width={300} height={100} />
            <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 bg-white/80 backdrop-blur-md rounded-full shadow-sm">
              <span className="status-dot status-red animate-pulse" />
              <span className="font-label font-bold text-[var(--on-surface)] text-sm tracking-widest">
                00:{duration.toString().padStart(2, "0")}
              </span>
            </div>
          </div>

          <button
            onClick={stopRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
              duration < MIN_DURATION
                ? "bg-[var(--surface-container-high)] text-[var(--outline)] cursor-not-allowed"
                : "bg-[var(--error)] text-white hover:bg-red-600 shadow-lg shadow-[var(--error)]/30 active:scale-95 cursor-pointer"
            }`}
          >
            <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              stop_circle
            </span>
          </button>

          <p className="text-xs font-label font-bold uppercase tracking-widest mt-6" style={{ color: duration >= MIN_DURATION ? 'var(--primary)' : 'var(--on-surface-variant)' }}>
            {duration < MIN_DURATION ? `Keep reading for ${MIN_DURATION - duration}s` : "Analysis Ready — Tap to stop"}
          </p>
        </div>
      )}

      {(state === "uploading" || state === "analyzing") && (
        <div className="animate-fade-in-up flex flex-col items-center py-10 w-full">
          <div className="relative flex justify-center items-center w-24 h-24 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-[var(--primary)]/20 border-t-[var(--primary)] animate-spin" />
            <span className="material-symbols-outlined text-[var(--primary)] text-3xl">auto_awesome</span>
          </div>
          <h3 className="font-headline font-bold text-xl text-[var(--on-surface)] mb-2">
            {state === "uploading" ? "Uploading Source Audio" : "Analyzing Biomarkers"}
          </h3>
          <p className="text-sm font-body text-[var(--on-surface-variant)]">This takes about 5 seconds...</p>
        </div>
      )}

      {state === "done" && result && (
        <div className="animate-fade-in-up flex flex-col items-center py-8">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6 shadow-lg shadow-green-100/50">
            <span className="material-symbols-outlined text-green-600 text-[40px]">check_circle</span>
          </div>
          <h3 className="font-headline font-bold text-2xl text-[var(--on-surface)] mb-2">Analysis Complete!</h3>
          
          {result.score > 0 && (
            <div className="my-6 text-center">
              <span className="font-label text-[10px] uppercase tracking-widest text-[var(--on-surface-variant)] block mb-1">Health Score</span>
              <p className="text-5xl font-extrabold font-headline text-gradient">{result.score}</p>
            </div>
          )}

          <div className="flex gap-4 mt-4 text-center justify-center">
            <button onClick={reset} className="px-6 py-3 rounded-full font-label font-bold text-xs uppercase tracking-widest bg-[var(--surface-container-high)] text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-highest)] active:scale-95 transition-all">
              Record Again
            </button>
            <button onClick={() => window.location.href = "/patient/dashboard"} className="px-6 py-3 rounded-full font-label font-bold text-xs uppercase tracking-widest bg-[var(--primary)] text-white hover:bg-[var(--primary-container)] shadow-lg shadow-[var(--primary)]/20 active:scale-95 transition-all">
              Return to Portal
            </button>
          </div>
        </div>
      )}

      {state === "error" && (
        <div className="animate-fade-in-up flex flex-col items-center py-8">
          <div className="w-20 h-20 rounded-full bg-[var(--error-container)] flex items-center justify-center mb-6 shadow-lg shadow-[var(--error)]/20">
            <span className="material-symbols-outlined text-[var(--error)] text-[40px]">error</span>
          </div>
          <h3 className="font-headline font-bold text-xl text-[var(--on-surface)] mb-2">Action Failed</h3>
          <p className="text-sm font-body text-[var(--on-surface-variant)] max-w-sm mx-auto mb-8">{error}</p>
          <button onClick={reset} className="px-8 py-3 rounded-full font-label font-bold text-xs uppercase tracking-widest bg-[var(--surface-container-lowest)] border-2 border-[var(--error)] text-[var(--error)] hover:bg-[var(--error-container)] active:scale-95 transition-all">
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
