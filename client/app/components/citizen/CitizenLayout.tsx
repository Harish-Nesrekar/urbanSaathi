"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import CitizenSidebar from "./CitizenSidebar";
import CitizenHeader from "./CitizenHeader";
import PageTransition from "./PageTransition";
import { API_BASE } from "@/lib/citizen-api";

const pageInfo: Record<string, { title: string; subtitle: string }> = {
  "/citizen/dashboard": {
    title: "Overview",
    subtitle: "A quick view of your civic activity",
  },
  "/citizen/report": {
    title: "Report an issue",
    subtitle: "Help make your neighbourhood better",
  },
  "/citizen/complaints": {
    title: "My complaints",
    subtitle: "Track the status of your reports",
  },
  "/citizen/account": {
    title: "Profile & Settings",
    subtitle: "Manage your personal details & security",
  },
  "/citizen/profile": {
    title: "Profile",
    subtitle: "Manage your personal details",
  },
  "/citizen/settings": {
    title: "Settings",
    subtitle: "Keep your account secure",
  },
};

export default function CitizenLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarPreferenceLoaded, setSidebarPreferenceLoaded] = useState(false);

  // Restore the user's sidebar preference after mounting.
  useEffect(() => {
    const savedPreference = window.localStorage.getItem(
      "citizen-sidebar-collapsed"
    );

    setSidebarCollapsed(savedPreference === "true");
    setSidebarPreferenceLoaded(true);
  }, []);

  // Persist changes so navigation and refreshes keep the same sidebar state.
  useEffect(() => {
    if (!sidebarPreferenceLoaded) return;

    window.localStorage.setItem(
      "citizen-sidebar-collapsed",
      String(sidebarCollapsed)
    );
  }, [sidebarCollapsed, sidebarPreferenceLoaded]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function verifyCitizen() {
      try {
        const response = await fetch(`${API_BASE}/api/test/citizen`, {
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json().catch(() => ({}));
        if (cancelled) return;

        if (response.status === 401) {
          window.location.replace("/");
          return;
        }

        if (response.status === 403) {
          setError(
            data?.message ||
              "Your account does not have permission to access this page."
          );
          setChecking(false);
          return;
        }

        if (!response.ok) {
          throw new Error(data?.message || "Could not verify citizen access.");
        }

        if (data?.user?.role !== "CITIZEN") {
          setError(
            "This account does not have citizen access. Sign in using the correct account type."
          );
          setChecking(false);
          return;
        }

        setError("");
        setChecking(false);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to reach the server. Please try again."
        );
        setChecking(false);
      }
    }

    void verifyCitizen();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const info = pageInfo[pathname] || pageInfo["/citizen/dashboard"];

  if (checking) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#FFFCF7] text-[#49243F]">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#EAE0D2] border-t-[#49243F]" />
          <p className="mt-4 text-sm font-semibold">Verifying your account…</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#FFFCF7] p-5">
        <div className="max-w-md rounded-3xl border border-[#EAE0D2] bg-white p-8 text-center shadow-md">
          <h1 className="text-xl font-black text-[#352033]">
            Unable to verify your account
          </h1>
          <p className="mt-3 text-sm text-[#786B78]">{error}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#49243F] px-5 py-3 text-sm font-bold text-[#F3DCA5] shadow-sm hover:bg-[#291526]"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.replace("/")}
              className="rounded-xl border border-[#E5D3A9] bg-white px-5 py-3 text-sm font-bold text-[#49243F] hover:bg-[#F7F0E8]"
            >
              Sign in
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF7] text-[#352033]">
      {/* Responsive citizen navigation */}
      <CitizenSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
      />

      {/* Main content */}
      <div
        className={`min-w-0 transition-[padding] duration-300 ${
          sidebarCollapsed ? "lg:pl-[82px]" : "lg:pl-[252px]"
        }`}
      >
        <CitizenHeader
          title={info.title}
          subtitle={info.subtitle}
        />

        <main className="mx-auto max-w-7xl p-4 pb-32 sm:p-7 sm:pb-32 lg:p-9 lg:pb-9">
          <PageTransition>{children}</PageTransition>

          <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#EAE0D2] py-6 text-xs text-[#927D8D] sm:flex-row">
            <span>
              © {new Date().getFullYear()} UrbanSaathi · Smart City Services
            </span>
            <span className="font-semibold text-[#A17B43]">
              Live Citizen Municipal Dashboard
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
