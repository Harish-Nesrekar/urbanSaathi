
"use client";

import { useCallback, useEffect, useState } from "react";

import AdminLayout from "../components/AdminLayout";
import DepartmentManagement from "../components/DepartmentManagement";

import {
  verifyAdmin,
} from "@/lib/admin/api";

import {
  getErrorMessage,
  isAuthenticationError,
} from "@/lib/admin/utils";

import type {
  AdminUser,
  AuthState,
} from "@/lib/admin/types";

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0c1428] px-5">
      <div className="w-full max-w-sm rounded-[28px] border border-white/10 bg-[#151f36] p-8 text-center shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c5a66b]/20 bg-[#c5a66b]/10">
          <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-white/10 border-t-[#c5a66b]" />
        </div>

        <h1 className="mt-5 text-lg font-semibold text-white">
          Preparing department management
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Verifying your administrator access...
        </p>
      </div>
    </main>
  );
}

export default function AdminDepartmentsPage() {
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
            "Unable to verify administrator access."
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

  if (authState === "checking") {
    return <LoadingScreen />;
  }

  if (authState === "error" || !admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0c1428] p-5">
        <section className="w-full max-w-md rounded-[28px] border border-white/10 bg-[#151f36] p-8 text-center shadow-2xl">
          <h1 className="text-xl font-semibold text-white">
            Unable to open department management
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            {authError ||
              "Your administrator session could not be verified."}
          </p>

          <button
            type="button"
            onClick={redirectToLogin}
            className="mt-6 rounded-xl bg-[#334d91] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#405fae] focus:outline-none focus:ring-2 focus:ring-[#c5a66b]"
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
      title="Department Management"
      onSignOut={redirectToLogin}
    >
      <main className="mx-auto w-full max-w-[1500px] space-y-6 pb-10">
        <DepartmentManagement />
      </main>
    </AdminLayout>
  );
}
