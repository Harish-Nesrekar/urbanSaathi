
"use client";

import type { OverviewData } from "@/lib/admin/types";

type Props = {
  overview: OverviewData | null;
  loading: boolean;
};

export default function ReportsAnalytics({ overview, loading }: Props) {
  const stats = overview?.stats;

  const total = stats?.totalComplaints ?? 0;
  const resolved = stats?.resolvedComplaints ?? 0;
  const pending = stats?.pendingComplaints ?? 0;
  const citizens = stats?.totalCitizens ?? 0;

  const resolutionRate =
    total > 0 ? Math.min(100, Math.round((resolved / total) * 100)) : 0;

  const reports = [
    {
      label: "Total Complaints",
      value: total,
      icon: "▤",
      iconStyle: "border-[#dce3f1] bg-[#eef2fa] text-[#334D91]",
      glowStyle: "bg-[#334D91]/10",
    },
    {
      label: "Pending Complaints",
      value: pending,
      icon: "◷",
      iconStyle: "border-[#eadfc9] bg-[#faf5e9] text-[#a17d3f]",
      glowStyle: "bg-[#C5A66B]/15",
    },
    {
      label: "Resolved Complaints",
      value: resolved,
      icon: "✓",
      iconStyle: "border-[#dce3f1] bg-[#eef2fa] text-[#334D91]",
      glowStyle: "bg-[#334D91]/10",
    },
    {
      label: "Registered Citizens",
      value: citizens,
      icon: "♙",
      iconStyle: "border-[#eadfc9] bg-[#faf5e9] text-[#a17d3f]",
      glowStyle: "bg-[#C5A66B]/15",
    },
  ];

  return (
    <section
      id="reports-analytics"
      className="relative isolate overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F4F6FA] p-4 shadow-[0_12px_35px_-28px_rgba(12,20,40,0.3)] sm:rounded-3xl sm:p-6 lg:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-[#334D91]/[0.06] blur-3xl"
      />

      {/* Header */}
      <div className="relative mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-[#10182D] sm:text-xl">
              Reports &amp; Analytics
            </h2>

            <span className="rounded-full border border-[#C5A66B]/40 bg-[#C5A66B]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#92723D]">
              Insights
            </span>
          </div>

          <p className="mt-1 text-sm leading-5 text-slate-500">
            Overview of civic complaints and citizen activity.
          </p>
        </div>

        <span
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"
          role="status"
          aria-live="polite"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              loading
                ? "animate-pulse bg-[#C5A66B]"
                : "bg-[#334D91]"
            }`}
          />
          {loading ? "Updating reports" : "Live dashboard data"}
        </span>
      </div>

      {loading ? (
        <div
          className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          role="status"
          aria-label="Loading reports"
        >
          {reports.map((report) => (
            <div
              key={report.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="h-4 w-32 animate-pulse rounded-md bg-slate-100" />
                <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              </div>

              <div className="mt-5 h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
            </div>
          ))}

          <p className="sr-only">Loading reports...</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {reports.map((report) => (
              <article
                key={report.label}
                className="group relative isolate min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_5px_20px_-18px_rgba(12,20,40,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A66B]/50 hover:shadow-[0_12px_28px_-20px_rgba(12,20,40,0.35)] sm:p-5"
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-8 -top-10 -z-10 h-28 w-28 rounded-full ${report.glowStyle} blur-2xl`}
                />

                <div className="flex items-start justify-between gap-3">
                  <p className="max-w-[160px] text-sm font-medium leading-5 text-slate-500">
                    {report.label}
                  </p>

                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg ${report.iconStyle}`}
                  >
                    {report.icon}
                  </span>
                </div>

                <p className="mt-5 break-words text-3xl font-bold tracking-tight text-[#10182D]">
                  {report.value.toLocaleString("en-IN")}
                </p>

                <div className="mt-4 h-1 w-10 rounded-full bg-[#C5A66B] transition-all duration-300 group-hover:w-16" />
              </article>
            ))}
          </div>

          {/* Resolution rate */}
          <div className="relative mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_5px_20px_-18px_rgba(12,20,40,0.3)] sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#334D91]/[0.06] blur-3xl"
            />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C5A66B]/40 bg-[#C5A66B]/10 text-lg text-[#92723D]">
                    ↗
                  </span>

                  <div>
                    <h3 className="font-semibold text-[#10182D]">
                      Complaint Resolution Rate
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Percentage of complaints marked resolved.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-baseline gap-1 sm:shrink-0">
                <span className="text-4xl font-bold tracking-tight text-[#334D91]">
                  {resolutionRate}
                </span>
                <span className="text-xl font-semibold text-[#8C9BC0]">
                  %
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div
              className="relative mt-6 h-3 overflow-hidden rounded-full border border-slate-200 bg-[#edf0f6]"
              role="progressbar"
              aria-label="Complaint resolution rate"
              aria-valuenow={resolutionRate}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#334D91] to-[#6079B5] transition-[width] duration-700 ease-out"
                style={{ width: `${resolutionRate}%` }}
              />
            </div>

            <div className="relative mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-slate-500">
                <span className="font-bold text-[#334D91]">
                  {resolved.toLocaleString("en-IN")}
                </span>{" "}
                resolved out of{" "}
                <span className="font-bold text-[#10182D]">
                  {total.toLocaleString("en-IN")}
                </span>{" "}
                total complaints.
              </p>

              <span className="w-fit rounded-full border border-[#C5A66B]/40 bg-[#C5A66B]/10 px-3 py-1.5 text-[11px] font-semibold text-[#92723D]">
                {total === 0
                  ? "No complaints yet"
                  : resolutionRate === 100
                    ? "All complaints resolved"
                    : `${100 - resolutionRate}% remaining`}
              </span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
