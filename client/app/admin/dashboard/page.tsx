
"use client";

import { useCallback, useEffect, useState } from "react";

import AdminLayout from "../components/AdminLayout";
import OverviewStats from "../components/OverviewStats";
import RecentCitizens from "../components/RecentCitizens";

import {
  fetchOverview,
  verifyAdmin,
  logoutAdmin,
} from "@/lib/admin/api";

import {
  getErrorMessage,
  isAuthenticationError,
} from "@/lib/admin/utils";

import type {
  AdminUser,
  AuthState,
  OverviewData,
} from "@/lib/admin/types";

const REFRESH_INTERVAL = 15_000;

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0c1428] px-5">
      <div className="w-full max-w-sm rounded-[28px] border border-white/10 bg-[#151f36] p-8 text-center shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c5a66b]/20 bg-[#c5a66b]/10">
          <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-white/10 border-t-[#c5a66b]" />
        </div>

        <h1 className="mt-5 text-lg font-semibold text-white">
          Preparing your dashboard
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Just a moment while everything loads.
        </p>
      </div>
    </main>
  );
}

export default function AdminDashboard() {
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [authError, setAuthError] = useState("");

 const redirectToLogin = useCallback(async () => {
  try {
    await logoutAdmin();
  } catch (error) {
    console.error("Admin logout failed:", error);
  } finally {
    window.location.replace("/");
  }
}, []);

  const loadOverview = useCallback(
    async (silent = false) => {
      if (!silent) {
        setOverviewLoading(true);
      }

      setOverviewError("");

      try {
        const data = await fetchOverview();
        setOverview(data);
      } catch (error) {
        if (isAuthenticationError(error)) {
          redirectToLogin();
          return;
        }

        setOverviewError(
          getErrorMessage(
            error,
            "Unable to load dashboard information."
          )
        );
      } finally {
        if (!silent) {
          setOverviewLoading(false);
        }
      }
    },
    [redirectToLogin]
  );

  // Verify existing admin session.
  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      try {
        const verifiedAdmin = await verifyAdmin();

        if (cancelled) return;

        setAdmin(verifiedAdmin);
        setAuthState("authenticated");
      } catch (error) {
        if (cancelled) return;

        if (isAuthenticationError(error)) {
          redirectToLogin();
          return;
        }

        setAuthError(
          getErrorMessage(
            error,
            "Unable to verify your session."
          )
        );

        setAuthState("error");
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [redirectToLogin]);

  // Initial dashboard data.
  useEffect(() => {
    if (authState !== "authenticated") return;

    void loadOverview();
  }, [authState, loadOverview]);

  // Background synchronization.
  useEffect(() => {
    if (authState !== "authenticated") return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadOverview(true);
      }
    }, REFRESH_INTERVAL);

    return () => window.clearInterval(intervalId);
  }, [authState, loadOverview]);

  const adminProfile = admin as
    | (AdminUser & {
        full_name?: string;
        name?: string;
      })
    | null;

  const greetingName =
    adminProfile?.full_name?.trim() ||
    adminProfile?.name?.trim() ||
    "there";

  const firstName = greetingName.split(" ")[0];

  if (authState === "checking") {
    return <LoadingScreen />;
  }

  if (authState === "error" || !admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0c1428] p-5">
        <section className="w-full max-w-md rounded-[28px] border border-white/10 bg-[#151f36] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-2xl font-bold text-rose-400">
            !
          </div>

          <h1 className="mt-5 text-xl font-semibold text-white">
            Unable to open your dashboard
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            {authError ||
              "Your session could not be verified. Please sign in again."}
          </p>

          <button
            type="button"
            onClick={redirectToLogin}
            className="mt-6 rounded-xl bg-[#334d91] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#405fae] focus:outline-none focus:ring-2 focus:ring-[#c5a66b] focus:ring-offset-2 focus:ring-offset-[#151f36]"
          >
            Return to sign in
          </button>
        </section>
      </main>
    );
  }

  return (
    <AdminLayout
      adminId={admin.id}
      title="Overview"
      workspaceLabel="City Operations"
      onSignOut={redirectToLogin}
    >
      <main className="mx-auto w-full max-w-[1500px] space-y-8 pb-6">

        {/* Welcome banner */}
        <section className="relative isolate overflow-hidden rounded-[26px] border border-[#273858] bg-gradient-to-br from-[#172541] via-[#111d35] to-[#0d172b] px-5 py-7 shadow-[0_24px_65px_-30px_rgba(10,20,43,0.4)] sm:px-8 sm:py-9 lg:px-10">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full bg-[#3c5fa8]/25 blur-[90px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 h-80 w-80 rounded-full bg-[#c5a66b]/10 blur-[90px]"
          />

          <div className="relative max-w-3xl">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#c5a66b]/30 bg-[#c5a66b]/10 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e0c58f] sm:text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d9b978]" />
              City Operations
            </div>

            <h2 className="mt-6 text-[29px] font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-[44px]">
              Welcome back,{" "}
              <span className="text-[#dfc28a]">
                {firstName}.
              </span>
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              A clear view of your city's citizens and service
              performance. Monitor municipal services and stay
              informed about what's happening across your city.
            </p>
          </div>

          <div className="relative mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c5a66b]/20 bg-[#c5a66b]/10 text-[#dfc28a]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5.5 9.5V21h13V9.5" />
                <path d="M9 21v-6h6v6" />
              </svg>
            </div>

            <div>
              <p className="text-xs font-semibold text-white">
                Building better city services
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Every complaint matters. Every improvement counts.
              </p>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="min-w-0">
          <OverviewStats
            overview={overview}
            loading={overviewLoading}
          />

          {overviewError && (
  <div
    role="alert"
    className="mt-4 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
  >
    {overviewError}
  </div>
)}
        </section>

        {/* Recent citizens */}
        <RecentCitizens
          citizens={overview?.recentCitizens ?? []}
          loading={overviewLoading}
          error={overviewError}
        />

      </main>
    </AdminLayout>
  );
}
