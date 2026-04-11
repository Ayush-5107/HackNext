"use client";

import { useEffect, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import ThemeProvider from "@/components/shared/ThemeProvider";
import Navbar from "@/components/shared/Navbar";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { User } from "@/types";

const PUBLIC_ROUTES = ["/login", "/signup", "/onboarding"];

export default function ClientLayout({ children }: { children: ReactNode }) {
  const { user, setUser, setToken, setLoading, isLoading } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  const isPublicRoute = PUBLIC_ROUTES.some((r) => pathname.startsWith(r));

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        if (!isPublicRoute) router.push("/login");
        return;
      }

      setToken(token);

      try {
        const res = await api.get("/auth/me");
        const userData: User = res.data;
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        if (!isPublicRoute) router.push("/login");
      }

      setLoading(false);
    };

    init();
  }, []);

  return (
    <ThemeProvider>
      {!isPublicRoute && user && <Navbar />}
      <main
        className={
          !isPublicRoute && user
            ? "md:ml-64 md:pt-0 pt-0 pb-20 md:pb-0 min-h-screen min-h-[100dvh]"
            : "min-h-screen min-h-[100dvh]"
        }
      >
        {isPublicRoute ? (
          children
        ) : isLoading ? (
          <div className="flex items-center justify-center min-h-screen">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border-3 border-violet-500/30 border-t-violet-500 animate-spin" />
              <p className="text-[var(--muted)] text-sm font-medium">Loading VoiceDiary...</p>
            </div>
          </div>
        ) : (
          children
        )}
      </main>
    </ThemeProvider>
  );
}
