"use client";

import { useState } from "react";
import CitizenLayout from "../../components/citizen/CitizenLayout";
import { citizenFetch } from "@/lib/citizen-api";

const inputClass =
  "mt-2 w-full rounded-xl border border-[#e8dfd2] bg-white px-4 py-3 text-sm text-[#302438] outline-none transition placeholder:text-[#9b909d] focus:border-[#76566f] focus:ring-4 focus:ring-[#76566f]/10 disabled:bg-[#f7f3ed] disabled:text-[#8d8290]";

const labelClass = "block text-sm font-semibold text-[#44354a]";

export default function SettingsPage() {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/\d/.test(newPassword) ||
      !/[^A-Za-z0-9]/.test(newPassword) ||
      /\s/.test(newPassword)
    ) {
      setError(
        "Use 8+ characters with uppercase, lowercase, a number, and a special character. No spaces."
      );
      return;
    }

    setBusy(true);

    try {
      await citizenFetch("/api/profile/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setCurrent("");
      setNew("");
      setConfirmPassword("");
      setMessage("Password changed successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to change password."
      );
    } finally {
      setBusy(false);
    }
  }

  const fields: [string, string, (value: string) => void, string][] = [
    ["Current password", currentPassword, setCurrent, "current-password"],
    ["New password", newPassword, setNew, "new-password"],
    ["Confirm new password", confirmPassword, setConfirmPassword, "new-password"],
  ];

  return (
    <CitizenLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-[#e8dfd2] bg-gradient-to-br from-[#302438] via-[#49364b] to-[#76566f] p-6 shadow-sm sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#d9bd86]/25" />
          <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full border border-[#d9bd86]/20" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-[#d9bd86]/40 bg-[#d9bd86]/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#ead8b5]">
              Security Center
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#fffaf2] sm:text-4xl">
              Account Security
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#e6dce5]">
              Protect your citizen profile and keep your account secure with a
              strong, unique password.
            </p>
          </div>
        </section>

        <section className="max-w-2xl overflow-hidden rounded-3xl border border-[#e8dfd2] bg-white shadow-sm">
          <div className="border-b border-[#eee5da] bg-[#faf7f2] p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#e8dfd2] bg-white text-xl text-[#76566f]">
                🔐
              </div>
              <div>
                <h2 className="text-xl font-black text-[#302438]">
                  Change password
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#746879]">
                  Use a strong password that you do not use on other platforms.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="mb-5 rounded-2xl border border-[#d9bd86] bg-[#faf5e9] p-4 text-sm font-semibold text-[#62465f]"
              >
                {message}
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">
              {fields.map(([title, value, setter, autoComplete]) => (
                <label key={title} className={labelClass}>
                  {title}
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete={autoComplete}
                    value={value}
                    onChange={(event) => setter(event.target.value)}
                    minLength={title === "Current password" ? 1 : 8}
                    required
                    placeholder="••••••••"
                    disabled={busy}
                  />
                </label>
              ))}

              <div className="rounded-2xl border border-[#e8dfd2] bg-[#faf7f2] p-4 text-xs leading-6 text-[#746879]">
                <p className="font-bold text-[#62465f]">Password requirements</p>
                <p>
                  At least 8 characters, including an uppercase letter,
                  lowercase letter, a number, and a special symbol. Spaces are
                  not allowed.
                </p>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#76566f] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#62465f] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {busy ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Updating password…
                  </>
                ) : (
                  "Update Password →"
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
    </CitizenLayout>
  );
}
