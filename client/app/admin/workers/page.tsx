
"use client";

import { useCallback, useEffect, useState } from "react";

import AdminLayout from "../components/AdminLayout";
import WorkerManagement from "../components/WorkerManagement";

import {
  verifyAdmin,
} from "@/lib/admin/api";

import {
  getErrorMessage,
  isAuthenticationError,
} from "@/lib/admin/utils";

import type { AdminUser, AuthState } from "@/lib/admin/types";

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f6fa] px-5">
      <div className="text-center">
        <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-[3px] border-[#dce3f0] border-t-[#334d91]" />
        <p className="mt-4 text-sm font-medium text-[#52617d]">
          Verifying administrator access…
        </p>
      </div>
    </main>
  );
}

export default function AdminWorkersPage() {
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [authError, setAuthError] = useState("");

  const redirectToLogin = useCallback(() => {
  window.location.replace("/");
}, []);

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

  if (authState === "checking") {
    return <LoadingScreen />;
  }

  if (authState === "error" || !admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f6fa] p-5">
        <section className="w-full max-w-md rounded-3xl border border-[#e4e8f0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#10182d]">
            Admin access unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#68758d]">
            {authError || "Your administrator session could not be verified."}
          </p>

          <button
            type="button"
            onClick={redirectToLogin}
            className="mt-6 rounded-xl bg-[#172442] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263c68]"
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
      title="Worker Management"
      workspaceLabel="City Operations"
      onSignOut={redirectToLogin}
    >
      <div className="space-y-5 pb-6">
        <section className="relative overflow-hidden rounded-3xl border border-[#263c68] bg-gradient-to-br from-[#10182d] via-[#172442] to-[#263f78] p-5 shadow-[0_18px_45px_-28px_rgba(16,24,45,0.5)] sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#c5a66b]/15 blur-3xl"
          />

          <div className="relative">
            <span className="inline-flex rounded-full border border-[#c5a66b]/40 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e1c991]">
              City Operations
            </span>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Worker Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#c2cde0]">
              Manage municipal employees, create staff accounts, and
              organize your workforce by department.
            </p>
          </div>
        </section>

        <WorkerManagement />
      </div>
    </AdminLayout>
  );
}
