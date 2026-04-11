"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { TokenResponse } from "@/types";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { setToken, setUser } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await api.post<TokenResponse>("/auth/login", { email, password });
      
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("refresh_token", res.data.refresh_token);
      localStorage.setItem("user", JSON.stringify(res.data.user_data));
      
      setToken(res.data.token);
      setUser(res.data.user_data);
      
      if (res.data.user_data.role === "doctor") {
        router.push("/doctor/dashboard");
      } else {
        router.push("/patient/dashboard");
      }
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (typeof detail === "string") setError(detail);
      else if (Array.isArray(detail)) setError(detail.map((d: any) => d.msg || JSON.stringify(d)).join(", "));
      else setError("Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      let res;
      try {
         // Attempt login first
        res = await api.post<TokenResponse>("/auth/login", { email: "demo@sonicmed.app", password: "demo123" });
      } catch (err) {
        // If failed, auto-create the demo user
        await api.post("/auth/signup", { name: "Demo Patient", email: "demo@sonicmed.app", password: "demo123", role: "patient", age: 30 });
        res = await api.post<TokenResponse>("/auth/login", { email: "demo@sonicmed.app", password: "demo123" });
      }
      
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("refresh_token", res.data.refresh_token);
      localStorage.setItem("user", JSON.stringify(res.data.user_data));
      
      setToken(res.data.token);
      setUser(res.data.user_data);
      
      router.push("/patient/dashboard");
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (typeof detail === "string") setError(detail);
      else if (Array.isArray(detail)) setError(detail.map((d: any) => d.msg || JSON.stringify(d)).join(", "));
      else setError("Demo access failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[var(--background)]">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#90009f]/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-[#0042c7]/10 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#90009f] to-[#b125c0] mb-6 shadow-xl shadow-[#90009f]/20">
            <span className="material-symbols-outlined text-white text-3xl">mic</span>
          </div>
          <h1 className="font-headline text-3xl font-extrabold tracking-tight text-[#1d1a22] mb-2">Welcome Back</h1>
          <p className="text-[#524251] font-body">Sign in to continue your wellness journey</p>
        </div>

        <div className="glass-card p-8 shadow-xl">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-[#ba1a1a]/10 border border-[#ba1a1a]/20 text-[#ba1a1a] text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 stagger-children">
            <div>
              <label className="block font-label text-xs uppercase tracking-widest font-bold text-[#524251] mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block font-label text-xs uppercase tracking-widest font-bold text-[#524251]">
                  Password
                </label>
                <Link href="#" className="text-xs font-bold text-[#90009f] hover:underline">
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 rounded-xl bg-gradient-to-br from-[#90009f] to-[#b125c0] text-white font-bold text-lg shadow-xl shadow-[#90009f]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Sign In"
              )}
            </button>

            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-[#f3ebf7]"></div>
              <span className="flex-shrink-0 mx-4 font-label text-[10px] font-bold uppercase tracking-widest text-[#847182]">or</span>
              <div className="flex-grow border-t border-[#f3ebf7]"></div>
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isLoading}
              className="w-full py-4 rounded-xl border-2 border-[#f3ebf7] bg-white text-[#1d1a22] font-bold text-lg hover:border-[#90009f] hover:bg-[#90009f]/5 active:scale-[0.98] transition-all disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[#90009f]">bolt</span>
              Quick Demo Access
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-[#524251]">
              Don't have an account?{" "}
              <Link href="/signup" className="font-bold text-[#90009f] hover:underline">
                Start Free Trial
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
