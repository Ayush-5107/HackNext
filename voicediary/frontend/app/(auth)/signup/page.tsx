"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { TokenResponse } from "@/types";

export default function SignupPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient",
    age: 25,
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { setToken, setUser } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await api.post<TokenResponse>("/auth/signup", formData);
      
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
      else setError("Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[var(--background)]">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#90009f]/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-[#0042c7]/10 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <h1 className="font-headline text-3xl font-extrabold tracking-tight text-[#1d1a22] mb-2">Create Account</h1>
          <p className="text-[#524251] font-body">Begin your voice wellness tracking journey</p>
        </div>

        <div className="glass-card p-8 shadow-xl">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-[#ba1a1a]/10 border border-[#ba1a1a]/20 text-[#ba1a1a] text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 stagger-children">
            <div>
              <label className="block font-label text-xs uppercase tracking-widest font-bold text-[#524251] mb-2">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-widest font-bold text-[#524251] mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-widest font-bold text-[#524251] mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                minLength={8}
              />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-widest font-bold text-[#524251] mb-2">
                Age
              </label>
              <input
                type="number"
                required
                min={1}
                max={150}
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 25 })}
                placeholder="25"
              />
            </div>
            
            <div>
              <label className="block font-label text-xs uppercase tracking-widest font-bold text-[#524251] mb-2">
                I am a
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "patient" })}
                  className={`py-3 px-4 rounded-xl text-sm font-bold border-2 transition-all flex items-center justify-center gap-2
                    ${formData.role === "patient" 
                      ? "border-[#90009f] bg-[#90009f]/5 text-[#90009f]" 
                      : "border-transparent bg-white text-[#524251] hover:bg-white/50"}`}
                >
                  <span className="material-symbols-outlined text-[20px]">person</span>
                  Patient
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "doctor" })}
                  className={`py-3 px-4 rounded-xl text-sm font-bold border-2 transition-all flex items-center justify-center gap-2
                    ${formData.role === "doctor" 
                      ? "border-[#0042c7] bg-[#0042c7]/5 text-[#0042c7]" 
                      : "border-transparent bg-white text-[#524251] hover:bg-white/50"}`}
                >
                  <span className="material-symbols-outlined text-[20px]">stethoscope</span>
                  Doctor
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-4 rounded-xl bg-gradient-to-br from-[#90009f] to-[#b125c0] text-white font-bold text-lg shadow-xl shadow-[#90009f]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Create Account"
              )}
            </button>
          </form>
          
          <div className="mt-8 text-center pt-6 border-t border-[var(--outline-variant)]">
            <p className="text-sm text-[#524251]">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-[#90009f] hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
