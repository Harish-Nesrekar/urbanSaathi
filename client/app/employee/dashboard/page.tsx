"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DepartmentResponse, ActiveTab } from "../types";
import { API_BASE } from "../utils";
import Sidebar from "../components/Sidebar";

const PENDING_STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "REOPENED",
];

export default function EmployeeDashboardPage() {
  const [data, setData] = useState<DepartmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("ALL");
  const [greeting, setGreeting] = useState("Welcome");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    const hour = new Date().getHours();

    setGreeting(
      hour < 12
        ? "Good morning"
        : hour < 17
          ? "Good afternoon"
          : "Good evening"
    );
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      window.location.replace("/");
    }
  }, []);

  const loadDashboard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      if (!silent) setError("");

      try {
        const response = await fetch(
          `${API_BASE}/api/complaints/department`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json().catch(() => ({}));

        if (response.status === 401) {
          await handleSignOut();
          return;
        }

        if (response.status === 403) {
          setError(
            result.message ||
              "Your employee account does not have permission to access this dashboard."
          );
          return;
        }

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load dashboard information."
          );
        }

        setData(result as DepartmentResponse);
        setLastUpdated(new Date());
      } catch (err) {
        if (!silent) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to connect to the server."
          );
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [handleSignOut]
  );

  useEffect(() => {
    void loadDashboard();

    const interval = window.setInterval(() => {
      void loadDashboard(true);
    }, 10000);

    return () => window.clearInterval(interval);
  }, [loadDashboard]);

  const complaints = useMemo(
    () => data?.complaints || [],
    [data]
  );

  const counts = useMemo(() => {
    const result = {
      total: complaints.length,
      pending: 0,
      inProgress: 0,
      resolved: 0,
      rejected: 0,
    };

    for (const complaint of complaints) {
      const status = complaint.status?.toUpperCase();

      if (PENDING_STATUSES.includes(status)) {
        result.pending++;
      } else if (status === "IN_PROGRESS") {
        result.inProgress++;
      } else if (status === "RESOLVED") {
        result.resolved++;
      } else if (status === "REJECTED") {
        result.rejected++;
      }
    }

    return result;
  }, [complaints]);

  const resolutionRate = counts.total
    ? Math.round((counts.resolved / counts.total) * 100)
    : 0;

  const departmentValue = data?.department;

  const departmentName =
    typeof departmentValue === "string"
      ? departmentValue
      : departmentValue?.name ||
        data?.department_name ||
        "Department";

  const employeeName = data?.employee?.full_name || "Field Officer";
  const firstName = employeeName.split(" ")[0];

  const quickLinks = [
    {
      label: "All Complaints",
      href: "/employee/complaints",
      count: counts.total,
      description: "View department complaints",
      icon: "▤",
      style: "border-violet-200 bg-violet-50 text-violet-700",
    },
    {
      label: "Needs Action",
      href: "/employee/complaints/pending",
      count: counts.pending,
      description: "Require your attention",
      icon: "◷",
      style: "border-amber-200 bg-amber-50 text-amber-700",
    },
    {
      label: "In Progress",
      href: "/employee/complaints/in-progress",
      count: counts.inProgress,
      description: "Currently being handled",
      icon: "↗",
      style: "border-blue-200 bg-blue-50 text-blue-700",
    },
    {
      label: "Resolved",
      href: "/employee/complaints/resolved",
      count: counts.resolved,
      description: "Successfully completed",
      icon: "✓",
      style: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
  ];

  const workload = [
    {
      label: "Needs Action",
      count: counts.pending,
      color: "bg-amber-500",
      text: "text-amber-700",
    },
    {
      label: "In Progress",
      count: counts.inProgress,
      color: "bg-blue-500",
      text: "text-blue-700",
    },
    {
      label: "Resolved",
      count: counts.resolved,
      color: "bg-emerald-500",
      text: "text-emerald-700",
    },
    {
      label: "Rejected",
      count: counts.rejected,
      color: "bg-rose-500",
      text: "text-rose-700",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-slate-900">
      <div className="min-h-screen">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          departmentName={departmentName}
          employeeName={employeeName}
          setActiveTab={setActiveTab}
          activeTab={activeTab}
        />

        {/* Offset the entire dashboard shell from the fixed desktop sidebar.
            This keeps the header and page content aligned in both sidebar states. */}
        <div
          className={`min-h-screen min-w-0 flex-1 transition-[margin] duration-300 ease-in-out ${
            sidebarCollapsed ? "lg:ml-[82px]" : "lg:ml-[252px]"
          }`}
        >
          {/* Compact header */}
          <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
                className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-lg text-slate-700 lg:hidden"
              >
                ☰
              </button>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  Employee workspace
                </p>
                <p className="text-xs text-slate-500">
                  {departmentName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 text-xs font-medium text-slate-500 sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Live sync enabled
              </span>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
              >
                Sign out
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1600px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:pb-5">
            {/* Compact welcome section */}
            <section className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-700">
                    Employee dashboard
                  </span>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="text-xs text-slate-400">
                    {departmentName}
                  </span>
                </div>

                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  {greeting}, {firstName}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Here's your department's complaint overview.
                </p>
              </div>

              <div className="hidden text-right sm:block">
                <p className="text-xs text-slate-400">Last synced</p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {lastUpdated
                    ? lastUpdated.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Waiting for data"}
                </p>
              </div>
            </section>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => void loadDashboard()}
                  className="font-bold underline"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Complaint navigation - visible immediately */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">
                  Complaint workspace
                </h2>
                <span className="text-xs text-slate-400">
                  Quick access
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`grid h-9 w-9 place-items-center rounded-lg text-lg font-bold ${item.style}`}
                      >
                        {item.icon}
                      </span>

                      <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                        {loading ? (
                          <span className="inline-block h-7 w-8 animate-pulse rounded bg-slate-100" />
                        ) : (
                          item.count
                        )}
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-slate-800 group-hover:text-violet-700">
                      {item.label}
                    </h3>

                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* Compact performance overview */}
            <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.15fr_0.85fr]">
              <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">
                      Resolution performance
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Resolved complaints compared to total department complaints
                    </p>
                  </div>

                  <span className="rounded-lg bg-violet-50 px-3 py-2 text-lg font-extrabold text-violet-700">
                    {loading ? "—" : `${resolutionRate}%`}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">
                      Overall resolution
                    </span>
                    <span className="text-slate-700">
                      {counts.resolved} / {counts.total}
                    </span>
                  </div>

                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-valuenow={resolutionRate}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Resolution rate"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-500 transition-all duration-700"
                      style={{
                        width: `${loading ? 0 : resolutionRate}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Successfully resolved
                    </p>
                    <p className="mt-1 text-xl font-bold text-emerald-600">
                      {loading ? "—" : counts.resolved}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Still requiring attention
                    </p>
                    <p className="mt-1 text-xl font-bold text-amber-600">
                      {loading
                        ? "—"
                        : counts.pending + counts.inProgress}
                    </p>
                  </div>
                </div>
              </article>

              <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <h2 className="text-sm font-bold text-slate-800">
                  Workload distribution
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Current complaint status breakdown
                </p>

                <div className="mt-5 space-y-4">
                  {workload.map((item) => {
                    const percentage = counts.total
                      ? Math.round((item.count / counts.total) * 100)
                      : 0;

                    return (
                      <div key={item.label}>
                        <div className="mb-1.5 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${item.color}`}
                            />
                            <span className="text-xs font-medium text-slate-600">
                              {item.label}
                            </span>
                          </div>

                          <span className={`text-xs font-bold ${item.text}`}>
                            {loading ? "—" : item.count}
                            {!loading && (
                              <span className="ml-2 font-normal text-slate-400">
                                {percentage}%
                              </span>
                            )}
                          </span>
                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${item.color} transition-all duration-700`}
                            style={{
                              width: `${loading ? 0 : percentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            </section>

            <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-400">
                UrbanSaathi · Employee Operations
              </p>
              <p className="text-xs text-slate-400" aria-live="polite">
                {lastUpdated
                  ? `Live sync · ${lastUpdated.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}`
                  : "Waiting for dashboard data"}
              </p>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}