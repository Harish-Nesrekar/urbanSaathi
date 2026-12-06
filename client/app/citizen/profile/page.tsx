"use client";

import { useEffect, useState } from "react";
import CitizenLayout from "../../components/citizen/CitizenLayout";
import { citizenFetch } from "@/lib/citizen-api";

const inputClass =
  "mt-2 w-full rounded-xl border border-[#e8dfd2] bg-white px-4 py-3 text-sm text-[#302438] outline-none transition placeholder:text-[#9b909d] focus:border-[#76566f] focus:ring-4 focus:ring-[#76566f]/10 disabled:bg-[#f7f3ed] disabled:text-[#8d8290]";

const labelClass = "block text-sm font-semibold text-[#44354a]";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    citizenFetch<any>("/api/profile")
      .then((data) => {
        const profile = data.profile || data.user || data;
        setName(profile.full_name || profile.fullName || "");
        setEmail(profile.email || "");
      })
      .catch((err) => setError(err.message));
  }, []);

  async function request(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await citizenFetch("/api/profile/request-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: name.trim() }),
      });
      setSent(true);
      setMessage("Verification code sent to your registered email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send OTP.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const data = await citizenFetch<any>("/api/profile/verify-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const profile = data.profile || data.user || data;
      setName(profile.full_name || profile.fullName || name);
      setSent(false);
      setOtp("");
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <CitizenLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-[#e8dfd2] bg-gradient-to-br from-[#302438] via-[#49364b] to-[#76566f] p-6 shadow-sm sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#d9bd86]/25" />
          <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full border border-[#d9bd86]/20" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-[#d9bd86]/40 bg-[#d9bd86]/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#ead8b5]">
              Citizen Account
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#fffaf2] sm:text-4xl">
              Profile Details
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#e6dce5]">
              Keep your registered name and contact information up to date.
            </p>
          </div>
        </section>

        <section className="max-w-2xl overflow-hidden rounded-3xl border border-[#e8dfd2] bg-white shadow-sm">
          <div className="border-b border-[#eee5da] bg-[#faf7f2] p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#e8dfd2] bg-white text-xl text-[#76566f]">
                <span aria-hidden="true">♙</span>
              </div>
              <div>
                <h2 className="text-xl font-black text-[#302438]">
                  Personal details
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#746879]">
                  A 6-digit code sent to your registered email verifies name changes.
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

            <form onSubmit={request} className="space-y-5">
              <label className={labelClass}>
                Full name
                <input
                  className={inputClass}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={sent || busy}
                  maxLength={100}
                  required
                  placeholder="Your official full name"
                />
              </label>

              <label className={labelClass}>
                Registered email
                <input
                  className={`${inputClass} bg-[#f7f3ed] text-[#8d8290]`}
                  type="email"
                  value={email}
                  readOnly
                />
                <span className="mt-1 block text-xs font-normal text-[#938895]">
                  Email address is read-only for citizen security.
                </span>
              </label>

              {!sent && (
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#76566f] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#62465f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Sending verification code…
                    </>
                  ) : (
                    "Send verification code →"
                  )}
                </button>
              )}
            </form>

            {sent && (
              <form
                onSubmit={verify}
                className="mt-6 space-y-4 rounded-2xl border border-[#e8dfd2] bg-[#faf7f2] p-5 sm:p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8dfd2] bg-white text-lg text-[#76566f]">
                    ✉
                  </span>
                  <div>
                    <p className="font-bold text-[#302438]">Confirm Verification</p>
                    <p className="text-xs text-[#746879]">
                      Enter the code sent to your registered inbox.
                    </p>
                  </div>
                </div>

                <label className={labelClass}>
                  6-digit email OTP
                  <input
                    className={`${inputClass} max-w-xs text-center text-xl font-bold tracking-[0.4em]`}
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000000"
                    required
                    pattern="[0-9]{6}"
                    disabled={busy}
                  />
                </label>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={busy || otp.length !== 6}
                    className="rounded-xl bg-[#76566f] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#62465f] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy ? "Verifying…" : "Verify and save"}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setSent(false);
                      setOtp("");
                    }}
                    className="rounded-xl px-4 py-2 text-sm font-semibold text-[#746879] transition hover:bg-white disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </CitizenLayout>
  );
}
