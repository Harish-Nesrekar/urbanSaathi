
"use client";

import type { OverviewData } from "@/lib/admin/types";
import { formatCount } from "@/lib/admin/utils";

type Props = {
  overview: OverviewData | null;
  loading: boolean;
};

export default function OverviewStats({ overview, loading }: Props) {
  const complaintAvailable =
    overview?.availability.complaints === true;

  const primaryStats = [
    {
      label: "Total Citizens",
      value: formatCount(overview?.stats.totalCitizens),
      description: "Registered citizen accounts",
      icon: "♙",
      accent: "text-[#334d91]",
      iconBg: "bg-[#334d91]/[0.08]",
    },
    {
      label: "Total Complaints",
      value: formatCount(overview?.stats.totalComplaints),
      description: "Complaints recorded across the city",
      icon: "▤",
      accent: "text-[#a18149]",
      iconBg: "bg-[#c5a66b]/[0.13]",
    },
  ];

  const statusStats = [
    {
      label: "Pending",
      value: formatCount(overview?.stats.pendingComplaints),
      description: "Awaiting resolution",
      icon: "◷",
      color: "text-[#a18149]",
      dot: "bg-[#c5a66b]",
    },
    {
      label: "Resolved",
      value: formatCount(overview?.stats.resolvedComplaints),
      description: "Successfully completed",
      icon: "✓",
      color: "text-[#334d91]",
      dot: "bg-[#526ba5]",
    },
  ];

  const showSkeleton = loading && !overview;

  return (
    <section
      aria-label="City overview statistics"
      className="min-w-0 space-y-6"
    >
      {/* Section heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-5 w-[3px] rounded-full bg-[#c5a66b]" />
            <h2 className="text-lg font-bold tracking-tight text-[#10182d]">
              City overview
            </h2>
          </div>

          <p className="mt-1.5 text-sm text-[#818b9e]">
            A snapshot of citizens and municipal service activity.
          </p>
        </div>

        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-full border border-[#e7eaf0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#78849a]"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              loading
                ? "animate-pulse bg-[#c5a66b]"
                : "bg-[#526ba5]"
            }`}
          />
          {loading ? "Updating" : "Overview"}
        </span>
      </div>

      {/* Primary metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {primaryStats.map((stat) => (
          <article
            key={stat.label}
            className="group relative min-w-0 overflow-hidden rounded-2xl border border-[#e8ebf1] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(16,24,45,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_35px_-24px_rgba(16,24,45,0.28)] sm:p-6"
          >
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-14 h-36 w-36 rounded-full bg-[#334d91]/[0.035] blur-2xl transition-opacity group-hover:opacity-100"
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#78849a]">
                  {stat.label}
                </p>

                <p className="mt-4 break-words text-3xl font-bold tracking-[-0.04em] text-[#10182d] sm:text-4xl">
                  {showSkeleton ? (
                    <span className="inline-block h-10 w-24 animate-pulse rounded-lg bg-[#edf0f5]" />
                  ) : (
                    stat.value
                  )}
                </p>

                <p className="mt-2 text-xs text-[#929bad]">
                  {stat.description}
                </p>
              </div>

              <span
                aria-hidden="true"
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl ${stat.iconBg} ${stat.accent}`}
              >
                {stat.icon}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-x-6 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#334d91] to-[#c5a66b] transition-transform duration-300 group-hover:scale-x-100"
            />
          </article>
        ))}
      </div>

      {/* Complaint status overview */}
      <div className="overflow-hidden rounded-2xl border border-[#e8ebf1] bg-white shadow-[0_8px_30px_-26px_rgba(16,24,45,0.2)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf0f4] px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-sm font-bold text-[#18243d]">
              Complaint status
            </h3>
            <p className="mt-1 text-xs text-[#929bad]">
              Current resolution overview
            </p>
          </div>

          <span className="rounded-lg bg-[#f4f6fa] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#71809b]">
            Overall statistics
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#edf0f4] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {statusStats.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between gap-4 px-5 py-5 sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4f6fa] text-lg ${stat.color}`}
                  aria-hidden="true"
                >
                  {stat.icon}
                </span>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#28344e]">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xs text-[#929bad]">
                    {stat.description}
                  </p>
                </div>
              </div>

              <p className="shrink-0 text-2xl font-bold tracking-tight text-[#18243d]">
                {showSkeleton ? (
                  <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-[#edf0f5]" />
                ) : complaintAvailable ? (
                  stat.value
                ) : (
                  "—"
                )}
              </p>
            </div>
          ))}
        </div>

        {!complaintAvailable && !loading && (
          <p className="border-t border-[#edf0f4] px-5 py-3 text-xs text-[#9a7944] sm:px-6">
            Complaint statistics are currently unavailable.
          </p>
        )}
      </div>
    </section>
  );
}
