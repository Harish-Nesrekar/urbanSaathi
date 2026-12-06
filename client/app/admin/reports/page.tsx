
"use client";

import { useCallback, useEffect, useState } from "react";

import AdminLayout from "../components/AdminLayout";
import ReportsAnalytics from "../components/ReportsAnalytics";

import {
  fetchOverview,
  verifyAdmin,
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
        <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-[3px] border-white/10 border-t-[#c5a66b]" />

        <h1 className="mt-5 text-lg font-semibold text-white">
          Preparing reports
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Verifying administrator access...
        </p>
      </div>
    </main>
  );
}

export default function AdminReportsPage() {
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [authError, setAuthError] = useState("");

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");

const redirectToLogin = useCallback(() => {
  window.location.replace("/");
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
            "Unable to load reports and analytics.",
          ),
        );
      } finally {
        if (!silent) {
          setOverviewLoading(false);
        }
      }
    },
    [redirectToLogin],
  );

  // Verify administrator session.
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
            "Unable to verify administrator access.",
          ),
        );

        setAuthState("error");
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [redirectToLogin]);

  // Load analytics after authentication and refresh periodically.
  useEffect(() => {
    if (authState !== "authenticated") return;

    void loadOverview();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadOverview(true);
      }
    }, REFRESH_INTERVAL);

    return () => window.clearInterval(intervalId);
  }, [authState, loadOverview]);

  if (authState === "checking") {
    return <LoadingScreen />;
  }

  if (authState === "error" || !admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0c1428] p-5">
        <section className="w-full max-w-md rounded-[28px] border border-white/10 bg-[#151f36] p-8 text-center shadow-2xl">
          <h1 className="text-xl font-semibold text-white">
            Reports access unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            {authError ||
              "Your administrator session could not be verified."}
          </p>

          <button
            type="button"
            onClick={redirectToLogin}
            className="mt-6 rounded-xl bg-[#334d91] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#405fae]"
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
      title="Reports & Analytics"
      onSignOut={redirectToLogin}
    >
      <main className="mx-auto w-full max-w-[1500px] space-y-6 pb-10">
        <section className="relative overflow-hidden rounded-[28px] bg-[#10182D] p-6 text-white shadow-[0_18px_45px_-25px_rgba(12,20,40,0.55)] sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[#C5A66B]/20" />
          <div className="pointer-events-none absolute -right-5 -top-12 h-44 w-44 rounded-full border border-[#C5A66B]/15" />

          <div className="relative max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C5A66B]">
              UrbanSaathi Administration
            </p>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Reports & Analytics
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-300">
              Understand complaint trends and municipal service
              performance through your city-wide analytics.
            </p>

            <p className="mt-5 text-xs text-slate-400">
              Data synchronization: every 15 seconds while this page is visible.
            </p>
          </div>
        </section>

        {overviewError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {overviewError}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6">
          <ReportsAnalytics
            overview={overview}
            loading={overviewLoading}
          />
        </section>
      </main>
    </AdminLayout>
  );
}
