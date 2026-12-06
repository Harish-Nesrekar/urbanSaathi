"use client";

import { useEffect, useState } from "react";
import type { Complaint, ComplaintStatus } from "@/lib/admin/types";
import { formatDate, formatStatus } from "@/lib/admin/utils";

type Props = {
  complaint: Complaint | null;
  saving: boolean;
  onClose: () => void;
  onSave: (id: number, status: ComplaintStatus, note: string) => Promise<void>;
};

const statuses: ComplaintStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "REOPENED",
];

function getStatusStyle(status: ComplaintStatus): string {
  switch (status) {
    case "RESOLVED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "REJECTED":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "IN_PROGRESS":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "ASSIGNED":
      return "border-violet-200 bg-violet-50 text-violet-700";
    case "UNDER_REVIEW":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "REOPENED":
      return "border-orange-200 bg-orange-50 text-orange-700";
    case "SUBMITTED":
    default:
      return "border-[#c5a66b]/25 bg-[#c5a66b]/10 text-[#dfc28a]";
  }
}

export default function ComplaintDetailsModal({
  complaint,
  saving,
  onClose,
  onSave,
}: Props) {
  const [status, setStatus] = useState<ComplaintStatus>("SUBMITTED");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status);
      setNote("");
    }
  }, [complaint]);

  useEffect(() => {
    if (!complaint) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [complaint, saving, onClose]);

  if (!complaint) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto overscroll-contain bg-[#060b16]/80 p-2 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="complaint-dialog-title"
        className="relative my-2 max-h-[calc(100dvh-1rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2a3854] bg-[#111d35]/[0.98] p-4 shadow-[0_28px_90px_-30px_rgba(0,0,0,0.8)] sm:my-auto sm:max-h-[90vh] sm:rounded-3xl sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#3c5fa8]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 top-1/3 h-48 w-48 rounded-full bg-[#c5a66b]/10 blur-3xl"
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c5a66b]/25 bg-[#c5a66b]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#dfc28a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d9b978]" />
              Complaint details
            </span>

            <p className="mt-3 break-all text-xs font-semibold tracking-wide text-slate-400">
              {complaint.complaint_number}
            </p>

            <h2
              id="complaint-dialog-title"
              className="mt-2 break-words text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              {complaint.title}
            </h2>

            <div className="mt-3">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(complaint.status)}`}
              >
                {formatStatus(complaint.status)}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close complaint details"
            disabled={saving}
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a66b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <div className="relative mt-5 space-y-3 text-sm sm:mt-6 sm:space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#151f36]/90 p-4 sm:p-5">
            <p className="flex items-center gap-2 font-semibold text-[#dfc28a]">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#c5a66b]/10 text-[#dfc28a]">
                ≡
              </span>
              Description
            </p>
            <p className="mt-3 whitespace-pre-wrap break-words leading-6 text-slate-300">
              {complaint.description || "No description provided."}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#151f36]/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Citizen
              </p>
              <p className="mt-2 break-words font-semibold text-slate-100">
                {complaint.citizen_name || "Unknown citizen"}
              </p>
              <p className="mt-1 break-all text-xs leading-5 text-slate-400">
                {complaint.citizen_email || "—"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151f36]/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Department / Priority
              </p>
              <p className="mt-2 font-semibold text-slate-100">
                {complaint.department_id ?? "Department unavailable"}
              </p>
              <span className="mt-2 inline-flex rounded-full border border-amber-200/80 bg-amber-50/80 px-2.5 py-1 text-xs font-semibold text-amber-800">
                {complaint.priority}
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151f36]/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Location
              </p>
              <p className="mt-2 break-words leading-5 text-slate-300">
                {complaint.address || "Location not provided"}
              </p>

              {complaint.latitude != null &&
                complaint.longitude != null && (
                  <a
                    href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#c5a66b]/25 bg-[#c5a66b]/10 px-3 py-2 text-xs font-semibold text-[#dfc28a] transition-colors hover:bg-[#c5a66b]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a66b]"
                  >
                    View location on map
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151f36]/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Submitted
              </p>
              <p className="mt-2 font-medium text-slate-300">
                {formatDate(complaint.created_at)}
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Current status
              </p>
              <p className="mt-2 font-semibold text-[#dfc28a]">
                {formatStatus(complaint.status)}
              </p>
            </div>
          </div>
        </div>

        <div className="relative mt-5 rounded-2xl border border-white/10 bg-[#151f36]/90 p-4 sm:p-5">
          <div className="border-b border-white/10 pb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Administrator controls
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-white">
              Update complaint status
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Choose the new status and optionally add a note to the record.
            </p>
          </div>

          <label className="mt-4 block text-sm font-semibold text-[#dfc28a]">
            New status
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ComplaintStatus)
              }
              disabled={saving}
              className="mt-2 block min-h-11 w-full rounded-xl border border-[#34435f] bg-[#0c1428] px-3 py-3 font-normal text-slate-100 outline-none transition-colors focus:border-[#c5a66b] focus:ring-2 focus:ring-[#c5a66b]/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {formatStatus(item)}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-sm font-semibold text-[#dfc28a]">
            Admin note (optional)
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={1000}
              rows={3}
              disabled={saving}
              placeholder="Add a resolution note or explain the status change…"
              className="mt-2 block w-full resize-y rounded-xl border border-[#34435f] bg-[#0c1428] px-3 py-3 font-normal leading-6 text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-[#c5a66b] focus:ring-2 focus:ring-[#c5a66b]/20 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <span className="mt-1.5 block text-right text-[11px] font-normal text-slate-500">
              {note.length}/1000 characters
            </span>
          </label>

          <div className="mt-5 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="min-h-11 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a66b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void onSave(complaint.id, status, note)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#c5a66b]/40 bg-gradient-to-br from-[#3c5fa8] to-[#263e70] px-5 py-3 text-sm font-semibold text-white transition-colors hover:from-[#496fb5] hover:to-[#304d87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a66b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}
              {saving ? "Saving changes…" : "Save status"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
