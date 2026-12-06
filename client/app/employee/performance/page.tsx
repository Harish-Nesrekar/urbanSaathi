
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import { API_BASE } from "../utils";
import type {
  ActiveTab,
  Complaint,
  DepartmentResponse,
  EmployeeUser,
} from "../types";

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getAverageResolutionTime(complaints: Complaint[]) {
  const durations = complaints
    .filter((complaint) => complaint.created_at && complaint.resolved_at)
    .map((complaint) => {
      const created = new Date(complaint.created_at!).getTime();
      const resolved = new Date(complaint.resolved_at!).getTime();

      return (resolved - created) / (1000 * 60 * 60 * 24);
    })
    .filter((days) => Number.isFinite(days) && days >= 0);

  if (!durations.length) return null;

  return durations.reduce((sum, days) => sum + days, 0) / durations.length;
}

function MetricCard({
  title,
  value,
  description,
  icon,
  accent,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function EmployeePerformancePage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [employee, setEmployee] = useState<EmployeeUser | null>(null);
  const [departmentName, setDepartmentName] = useState("Department");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("ALL");

  const fetchComplaints = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_BASE}/api/complaints/department`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load performance data.");
      }

      const data: DepartmentResponse = await response.json();

      setComplaints(Array.isArray(data.complaints) ? data.complaints : []);

      const department =
        typeof data.department === "string"
          ? data.department
          : data.department?.name;

      setDepartmentName(
        department || data.department_name || "Department"
      );

      if (data.employee) {
        setEmployee({
          id: data.employee.id,
          full_name: data.employee.full_name,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading performance data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();

    const interval = window.setInterval(fetchComplaints, 10000);

    return () => window.clearInterval(interval);
  }, [fetchComplaints]);

  const metrics = useMemo(() => {
    const normalized = complaints.map((complaint) => ({
      ...complaint,
      normalizedStatus: complaint.status?.toUpperCase() || "",
    }));

    const total = normalized.length;

    const resolved = normalized.filter(
      (complaint) => complaint.normalizedStatus === "RESOLVED"
    );

    const inProgress = normalized.filter(
      (complaint) => complaint.normalizedStatus === "IN_PROGRESS"
    );

    const needsAction = normalized.filter((complaint) =>
      ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "REOPENED"].includes(
        complaint.normalizedStatus
      )
    );

    const rejected = normalized.filter(
      (complaint) => complaint.normalizedStatus === "REJECTED"
    );

    const resolutionRate = total
      ? Math.round((resolved.length / total) * 100)
      : 0;

    const averageDays = getAverageResolutionTime(resolved);

    const employeeName = (
      employee?.full_name ||
      employee?.name ||
      ""
    ).trim().toLowerCase();

    const assignedToEmployee = employeeName
      ? complaints.filter(
          (complaint) =>
            complaint.assigned_employee_name?.trim().toLowerCase() ===
            employeeName
        )
      : [];

    const employeeResolved = assignedToEmployee.filter(
      (complaint) => complaint.status?.toUpperCase() === "RESOLVED"
    );

    const recentResolved = [...resolved]
      .sort((a, b) => {
        const dateA = new Date(
          a.resolved_at || a.updated_at || a.created_at || 0
        ).getTime();

        const dateB = new Date(
          b.resolved_at || b.updated_at || b.created_at || 0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);

    return {
      total,
      resolved,
      inProgress,
      needsAction,
      rejected,
      resolutionRate,
      averageDays,
      assignedToEmployee,
      employeeResolved,
      recentResolved,
    };
  }, [complaints, employee]);

  const statusBreakdown = [
    {
      label: "Resolved",
      count: metrics.resolved.length,
      color: "bg-emerald-500",
      textColor: "text-emerald-700",
    },
    {
      label: "In Progress",
      count: metrics.inProgress.length,
      color: "bg-blue-500",
      textColor: "text-blue-700",
    },
    {
      label: "Needs Action",
      count: metrics.needsAction.length,
      color: "bg-amber-500",
      textColor: "text-amber-700",
    },
    {
      label: "Rejected",
      count: metrics.rejected.length,
      color: "bg-rose-500",
      textColor: "text-rose-700",
    },
  ];

  const employeeName =
    employee?.full_name || employee?.name || "Employee";


return (
  <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F6FB] text-[#17243B]">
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

    <main
      className={`min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out ${
        sidebarCollapsed ? "lg:ml-[82px]" : "lg:ml-[252px]"
      }`}
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow-sm lg:hidden"
                aria-label="Open sidebar"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Performance
              </h1>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Complaint resolution and department workload overview.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2">
            <p className="text-xs text-slate-500">Department</p>
            <p className="text-sm font-semibold text-slate-800">
              {departmentName}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
            <p className="text-sm text-rose-700">{error}</p>
            <button
              onClick={fetchComplaints}
              className="text-sm font-semibold text-rose-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-violet-600" />
            <p className="mt-4 text-sm text-slate-500">
              Loading performance data...
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Total Complaints"
                value={metrics.total}
                description="Complaints in your department"
                accent="bg-violet-50 text-violet-600"
                icon={<svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>}
              />

              <MetricCard
                title="Resolved"
                value={metrics.resolved.length}
                description="Successfully resolved complaints"
                accent="bg-emerald-50 text-emerald-600"
                icon={<svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" /></svg>}
              />

              <MetricCard
                title="In Progress"
                value={metrics.inProgress.length}
                description="Currently being handled"
                accent="bg-blue-50 text-blue-600"
                icon={<svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path strokeLinecap="round" d="M12 7v5l3 2" /></svg>}
              />

              <MetricCard
                title="Needs Action"
                value={metrics.needsAction.length}
                description="Waiting for department action"
                accent="bg-amber-50 text-amber-600"
                icon={<svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.9 2.7 17.5A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>}
              />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Complaint Resolution
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Share of department complaints marked resolved.
                    </p>
                  </div>
                  <span className="text-2xl font-bold text-violet-700">
                    {metrics.resolutionRate}%
                  </span>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-500 transition-all duration-500"
                    style={{ width: `${metrics.resolutionRate}%` }}
                  />
                </div>

                <div className="mt-3 flex justify-between text-xs text-slate-500">
                  <span>{metrics.resolved.length} resolved</span>
                  <span>{metrics.total} total complaints</span>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">
                      Average resolution time
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {metrics.averageDays === null
                        ? "—"
                        : `${metrics.averageDays.toFixed(1)} days`}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Based on complaints with creation and resolution dates
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">
                      Rejected complaints
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {metrics.rejected.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Marked as rejected in the department queue
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  Status Breakdown
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Current department complaint statuses.
                </p>

                <div className="mt-5 space-y-5">
                  {statusBreakdown.map((item) => {
                    const percentage = metrics.total
                      ? Math.round((item.count / metrics.total) * 100)
                      : 0;

                    return (
                      <div key={item.label}>
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                            <span className="text-sm font-medium text-slate-700">
                              {item.label}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-slate-900">
                            {item.count}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <p className="mt-1 text-right text-xs text-slate-400">
                          {percentage}%
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Employee Assignment Overview
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Complaints assigned to your employee account.
                  </p>
                </div>
                <span className="rounded-full bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-700">
                  {metrics.assignedToEmployee.length} assigned
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Assigned to you</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {metrics.assignedToEmployee.length}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-sm text-emerald-700">Resolved by you</p>
                  <p className="mt-2 text-2xl font-bold text-emerald-800">
                    {metrics.employeeResolved.length}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-sm text-blue-700">
                    Currently assigned and open
                  </p>
                  <p className="mt-2 text-2xl font-bold text-blue-800">
                    {metrics.assignedToEmployee.filter(
                      (complaint) =>
                        complaint.status?.toUpperCase() !== "RESOLVED" &&
                        complaint.status?.toUpperCase() !== "REJECTED"
                    ).length}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-5 text-slate-400">
                Employee-specific figures are matched using the
                assigned_employee_name field. If your backend does not
                populate that field, these figures may show zero.
              </p>
            </section>

            <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-base font-bold text-slate-900">
                  Recently Resolved Complaints
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest complaints marked as resolved.
                </p>
              </div>

              {metrics.recentResolved.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <p className="font-medium text-slate-700">
                    No resolved complaints yet
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Resolved complaints will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {metrics.recentResolved.map((complaint) => (
                    <div
                      key={complaint.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {complaint.title || `Complaint #${complaint.id}`}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {complaint.department_name || complaint.department
  ? ` · ${complaint.department_name || complaint.department}`
  : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Resolved
                        </span>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(
                            complaint.resolved_at || complaint.updated_at
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  </div>
);
}