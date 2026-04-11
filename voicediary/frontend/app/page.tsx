"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const { user, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // If logged in, redirect to dashboard automatically
    if (!isLoading && user) {
      if (user.role === "doctor") {
        router.push("/doctor/dashboard");
      } else {
        router.push("/patient/dashboard");
      }
    }
  }, [user, isLoading, router]);

  if (isLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--background)]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#b125c0]/30 border-t-[#90009f] animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-surface font-body selection:bg-primary/20 min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-xl docked full-width top-0 z-50 sticky flex justify-between items-center px-6 py-4 w-full shadow-sm">
        <div className="text-[#90009f] font-headline font-extrabold text-2xl tracking-tight">SonicMed</div>
        <nav className="hidden md:flex gap-8 items-center">
          <Link href="#" className="font-label text-sm uppercase tracking-widest font-semibold text-[#90009f]">Home</Link>
          <Link href="#" className="font-label text-sm uppercase tracking-widest font-semibold text-zinc-500 hover:opacity-80 transition-opacity">Features</Link>
          <Link href="#" className="font-label text-sm uppercase tracking-widest font-semibold text-zinc-500 hover:opacity-80 transition-opacity">Science</Link>
        </nav>
        <div className="flex gap-4 items-center">
          <Link href="/login" className="px-6 py-2 rounded-full font-label text-sm font-bold text-[#90009f] hover:bg-[#90009f]/5 transition-all">
            Login
          </Link>
          <Link href="/signup" className="px-8 py-2.5 rounded-full font-label text-sm font-bold bg-gradient-to-br from-[#90009f] to-[#b125c0] text-white shadow-lg active:scale-95 transition-all">
            Sign Up
          </Link>
        </div>
      </header>

      <main className="relative overflow-hidden flex-1">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 px-6 overflow-hidden">
          {/* Background Decorative Elements */}
          <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#90009f]/10 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-[20%] left-[-5%] w-[400px] h-[400px] bg-[#0042c7]/10 rounded-full blur-[100px] pointer-events-none"></div>
          
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative z-10 space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#ede6f1] rounded-full">
                <span className="material-symbols-outlined text-[#90009f] text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                <span className="font-label text-[10px] uppercase tracking-widest font-bold text-[#90009f]">Intelligence Reinvented</span>
              </div>
              <h1 className="font-headline text-6xl md:text-7xl font-extrabold tracking-tighter text-[#1d1a22] leading-[1.1]">
                Your Voice, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90009f] to-[#0042c7]">Reimagined.</span>
              </h1>
              <p className="text-lg md:text-xl text-[#524251] max-w-lg leading-relaxed">
                Introducing <span className="font-bold text-[#1d1a22]">SonicMed</span>. Record your thoughts, let AI analyze your bio-markers, and track your wellness journey with effortless vocal journaling.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/signup" className="px-10 py-5 rounded-xl bg-gradient-to-br from-[#90009f] to-[#b125c0] text-white font-bold text-lg shadow-2xl shadow-[#90009f]/20 active:scale-95 transition-all flex items-center justify-center gap-3">
                  Start Free Trial
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
                <button className="px-10 py-5 rounded-xl bg-[#ede6f1] text-[#1d1a22] font-bold text-lg hover:bg-[#e7e0eb] active:scale-95 transition-all flex items-center justify-center gap-3">
                  <span className="material-symbols-outlined">play_circle</span>
                  How it works
                </button>
              </div>
              
              <div className="flex items-center gap-6 pt-8">
                <div className="flex -space-x-4">
                  <img className="w-12 h-12 rounded-full border-4 border-[#fef7ff] object-cover" src="https://ui-avatars.com/api/?name=Emma+D&background=ffd6fb&color=90009f" alt="User 1" />
                  <img className="w-12 h-12 rounded-full border-4 border-[#fef7ff] object-cover" src="https://ui-avatars.com/api/?name=John+S&background=dce1ff&color=0042c7" alt="User 2" />
                  <img className="w-12 h-12 rounded-full border-4 border-[#fef7ff] object-cover" src="https://ui-avatars.com/api/?name=Sarah+W&background=e7e0eb&color=524251" alt="User 3" />
                </div>
                <p className="font-label text-sm text-[#524251]"><span className="font-bold text-[#1d1a22]">10k+</span> members tracking life</p>
              </div>
            </div>
            
            {/* SonicMed Hero Visualization */}
            <div className="relative animate-fade-in-up">
              <div className="relative aspect-square rounded-[4rem] overflow-hidden shadow-2xl transform rotate-3 scale-105 border-[12px] border-white">
                <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#90009f]/80 to-[#0042c7]/80 pointer-events-none"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#90009f]/40 to-transparent"></div>
                
                {/* Floating UI elements */}
                <div className="absolute top-12 left-12 right-12 glass-card p-6 rounded-3xl shadow-xl border-none">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#90009f] rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-xl">mic</span>
                      </div>
                      <div>
                        <p className="font-headline font-bold text-sm text-[#1d1a22]">Morning Reflection</p>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-label">02:45 Record Time</p>
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-[#90009f]/10 rounded-full flex items-center px-1">
                      <div className="w-4 h-4 bg-[#90009f] rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex gap-1 items-end h-12">
                    <div className="w-1 h-4 bg-[#90009f]/40 rounded-full"></div>
                    <div className="w-1 h-8 bg-[#90009f]/60 rounded-full"></div>
                    <div className="w-1 h-12 bg-[#90009f] rounded-full"></div>
                    <div className="w-1 h-6 bg-[#90009f]/50 rounded-full"></div>
                    <div className="w-1 h-10 bg-[#90009f] rounded-full"></div>
                    <div className="w-1 h-7 bg-[#90009f]/60 rounded-full"></div>
                    <div className="w-1 h-4 bg-[#90009f]/40 rounded-full"></div>
                    <div className="w-1 h-9 bg-[#90009f] rounded-full"></div>
                    <div className="w-1 h-5 bg-[#90009f]/50 rounded-full"></div>
                    <div className="w-1 h-11 bg-[#90009f] rounded-full"></div>
                  </div>
                </div>
              </div>
              
              {/* Insight Card */}
              <div className="absolute -bottom-8 -left-12 glass-card p-8 rounded-[2.5rem] shadow-2xl border-none max-w-[280px]">
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-[#B125C0]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                  <span className="font-label text-[10px] uppercase tracking-tighter font-extrabold text-[#90009f]">AI Sentiment Insight</span>
                </div>
                <p className="font-body text-sm text-[#1d1a22] leading-relaxed italic">
                  "Your vocal tone suggests a 15% increase in baseline vitality compared to yesterday."
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Loop Section */}
        <section className="py-24 px-6 overflow-hidden bg-white/50">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-4 gap-8">
              <div className="space-y-4">
                <div className="w-14 h-14 bg-[#f3ebf7] rounded-2xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#90009f]">record_voice_over</span>
                </div>
                <h4 className="font-headline font-bold text-xl">Record</h4>
                <p className="text-[#524251] text-sm leading-relaxed">Simply tap and talk. Your thoughts become structured health data in seconds.</p>
              </div>
              <div className="space-y-4">
                <div className="w-14 h-14 bg-[#f3ebf7] rounded-2xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#90009f]">psychology</span>
                </div>
                <h4 className="font-headline font-bold text-xl">Analyze</h4>
                <p className="text-[#524251] text-sm leading-relaxed">AI deciphers mood, energy, and stress levels from your unique vocal profile.</p>
              </div>
              <div className="space-y-4">
                <div className="w-14 h-14 bg-[#f3ebf7] rounded-2xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#90009f]">monitoring</span>
                </div>
                <h4 className="font-headline font-bold text-xl">Track</h4>
                <p className="text-[#524251] text-sm leading-relaxed">Visualize your wellness trajectory over months and years with high-fidelity orbs.</p>
              </div>
              <div className="space-y-4">
                <div className="w-14 h-14 bg-[#f3ebf7] rounded-2xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#90009f]">ios_share</span>
                </div>
                <h4 className="font-headline font-bold text-xl">Share</h4>
                <p className="text-[#524251] text-sm leading-relaxed">Securely export insights for your doctor or therapist with clinical precision.</p>
              </div>
            </div>
          </div>
        </section>
        
        {/* Call to Action Footer Section */}
        <section className="py-20 px-6">
          <div className="max-w-5xl mx-auto bg-[#1d1a22] rounded-[4rem] p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#90009f]/30 rounded-full blur-[100px]"></div>
              <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-[#0042c7]/30 rounded-full blur-[100px]"></div>
            </div>
            
            <div className="relative z-10">
              <h2 className="font-headline text-4xl md:text-5xl font-extrabold text-white mb-8 tracking-tight">Ready to find your <span className="text-[#ffd6fb]">Luminous</span> center?</h2>
              <p className="text-white/60 text-lg mb-12 max-w-xl mx-auto">Join thousands who have already transformed their reflection into actionable health data.</p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/signup" className="px-10 py-5 rounded-full bg-white text-zinc-900 font-extrabold text-lg hover:bg-zinc-100 transition-all">
                  Get Started Now
                </Link>
                <Link href="/login" className="px-10 py-5 rounded-full border-2 border-white/20 text-white font-extrabold text-lg hover:bg-white/5 transition-all">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 bg-background">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="font-headline font-extrabold text-xl text-[#90009f]">SonicMed</div>
          <div className="flex gap-8">
            <Link href="#" className="font-label text-[10px] uppercase tracking-widest text-[#524251] hover:text-[#90009f]">Privacy</Link>
            <Link href="#" className="font-label text-[10px] uppercase tracking-widest text-[#524251] hover:text-[#90009f]">Terms</Link>
            <Link href="#" className="font-label text-[10px] uppercase tracking-widest text-[#524251] hover:text-[#90009f]">Contact</Link>
          </div>
          <p className="text-[#524251] text-sm font-label">© {new Date().getFullYear()} SonicMed AI Health. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
