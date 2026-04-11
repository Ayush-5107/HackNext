"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mic, UserPlus } from "lucide-react";
import api from "@/lib/api";
import { setTokens, setStoredUser } from "@/lib/auth";
import { useAuthStore } from "@/store/authStore";
import type { TokenResponse } from "@/types";

interface SignupForm {
  name: string;
  email: string;
  password: string;
  age: number;
  role: "patient" | "doctor";
}

export default function SignupPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<SignupForm>({
    defaultValues: { role: "patient" },
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();

  const onSubmit = async (data: SignupForm) => {
    setLoading(true);
    setError("");

    try {
      const res = await api.post<TokenResponse>("/auth/signup", {
        ...data,
        age: Number(data.age),
        location: "",
        conditions: [],
        language: "english",
      });

      const { token, refresh_token, user_data } = res.data;
      setTokens(token, refresh_token);
      setStoredUser(user_data as unknown as Record<string, unknown>);
      setUser(user_data);
      setToken(token);

      router.push("/onboarding");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      setError(axiosErr.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 mb-4 shadow-lg shadow-violet-500/25">
            <Mic className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold gradient-text">Join VoiceDiary</h1>
          <p className="text-[var(--muted)] mt-2">Create your account to start tracking</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">Full Name</label>
              <input
                placeholder="John Doe"
                {...register("name", { required: "Name is required" })}
              />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                {...register("email", { required: "Email is required" })}
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">Age</label>
              <input
                type="number"
                placeholder="25"
                {...register("age", { required: "Age is required", min: { value: 1, message: "Invalid age" } })}
              />
              {errors.age && <p className="text-red-400 text-xs mt-1">{errors.age.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">I am a</label>
              <div className="grid grid-cols-2 gap-3">
                {(["patient", "doctor"] as const).map((role) => (
                  <label
                    key={role}
                    className="flex items-center gap-2 p-3 rounded-xl border border-[var(--border)] cursor-pointer hover:border-violet-500/50 transition-colors has-[:checked]:border-violet-500 has-[:checked]:bg-violet-500/10"
                  >
                    <input type="radio" value={role} {...register("role")} className="sr-only" />
                    <span className="text-sm font-medium capitalize">{role}</span>
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[var(--muted)] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-violet-400 hover:text-violet-300 font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
