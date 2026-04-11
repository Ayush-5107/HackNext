"use client";

import { useEffect, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import TopBar from "@/components/shared/TopBar";
import BottomNav from "@/components/shared/BottomNav";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { User } from "@/types";

const PUBLIC_ROUTES = ["/", "/login", "/signup", "/onboarding"];

export default function ClientLayout({ children }: { children: ReactNode }) {
  const { user, setUser, setToken, setLoading, isLoading } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  const isPublicRoute =
    pathname === "/" || PUBLIC_ROUTES.some((r) => r !== "/" && pathname.startsWith(r));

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

  const showNav = !isPublicRoute && user;

  return (
    <>
      {showNav && <TopBar />}
      <main
        className={
          showNav
            ? "pb-28 min-h-[100dvh] bg-[var(--background)]"
            : "min-h-[100dvh] bg-[var(--background)]"
        }
      >
        {isPublicRoute ? (
          children
        ) : isLoading ? (
          <div className="flex items-center justify-center min-h-[100dvh]">
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 rounded-full border-[3px] border-[#b125c0]/25 border-t-[#90009f] animate-spin" />
              <p className="text-[var(--on-surface-variant)] text-xs font-label uppercase tracking-[0.15em] font-semibold">
                Loading SonicMed…
              </p>
            </div>
          </div>
        ) : (
          children
        )}
      </main>
      {showNav && <BottomNav role={user.role} />}
    </>
  );
}
