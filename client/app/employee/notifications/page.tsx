
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";
import CustomSelect from "@/components/ui/CustomSelect";
import { API_BASE } from "../utils";
import type {
  ActiveTab,
  Complaint,
  DepartmentResponse,
  EmployeeUser,
} from "../types";

type Activity = {
  id: number;
  complaintId: number;
  title: string;
  description: string;
  status: string;
  date: string;
  department?: string;
};

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusDetails(status: string) {
  switch (status.toUpperCase()) {
    case "SUBMITTED":
      return {
        title: "New complaint submitted",
        description: "A citizen has submitted a new complaint.",
        color: "bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
      };

    case "UNDER_REVIEW":
      return {
        title: "Complaint under review",
        description: "A complaint is currently awaiting review.",
        color: "bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
      };

    case "ASSIGNED":
      return {
        title: "Complaint assigned",
        description: "A complaint has been assigned for action.",
        color: "bg-violet-50 text-violet-700",
        dot: "bg-violet-500",
      };

    case "IN_PROGRESS":
      return {
        title: "Complaint in progress",
        description: "Work is currently in progress on a complaint.",
        color: "bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
      };

    case "RESOLVED":
      return {
        title: "Complaint resolved",
        description: "A complaint has been marked as resolved.",
        color: "bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
      };

    case "REJECTED":
      return {
        title: "Complaint rejected",
        description: "A complaint has been marked as rejected.",
        color: "bg-rose-50 text-rose-700",
        dot: "bg-rose-500",
      };

    case "REOPENED":
      return {
        title: "Complaint reopened",
        description: "A previously closed complaint has been reopened.",
        color: "bg-orange-50 text-orange-700",
        dot: "bg-orange-500",
      };

    default:
      return {
        title: "Complaint updated",
        description: "A complaint has an updated status.",
        color: "bg-slate-100 text-slate-700",
        dot: "bg-slate-400",
      };
  }
}

export default function EmployeeNotificationsPage() {
  const router = useRouter();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [employee, setEmployee] = useState<EmployeeUser | null>(null);
  const [departmentName, setDepartmentName] = useState("Department");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("ALL");

  const [filter, setFilter] = useState("ALL");
  const [readIds, setReadIds] = useState<number[]>([]);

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
        throw new Error("Unable to load complaint activity.");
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
          : "Something went wrong while loading activity."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();

    const interval = window.setInterval(fetchComplaints, 15000);

    return () => window.clearInterval(interval);
  }, [fetchComplaints]);

  const activities = useMemo<Activity[]>(() => {
    return complaints
      .map((complaint) => {
        const status = complaint.status || "UNKNOWN";
        const details = getStatusDetails(status);

        return {
          id: complaint.id,
          complaintId: complaint.id,
          title: details.title,
          description: details.description,
          status,
          date:
            complaint.updated_at ||
            complaint.created_at ||
            complaint.assigned_at ||
            "",
          department:
  complaint.department_name || complaint.department,
        };
      })
      .sort((a, b) => {
        const dateA = new Date(a.date || 0).getTime();
        const dateB = new Date(b.date || 0).getTime();

        return dateB - dateA;
      });
  }, [complaints]);

  const filteredActivities = useMemo(() => {
    if (filter === "UNREAD") {
      return activities.filter(
        (activity) => !readIds.includes(activity.id)
      );
    }

    if (filter === "RESOLVED") {
      return activities.filter(
        (activity) => activity.status.toUpperCase() === "RESOLVED"
      );
    }

    if (filter === "PENDING") {
      return activities.filter((activity) =>
        ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "REOPENED"].includes(
          activity.status.toUpperCase()
        )
      );
    }

    return activities;
  }, [activities, filter, readIds]);

  const unreadCount = activities.filter(
    (activity) => !readIds.includes(activity.id)
  ).length;

  const markAsRead = (id: number) => {
    setReadIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  };

  const markAllAsRead = () => {
    setReadIds(activities.map((activity) => activity.id));
  };

  const openComplaint = (activity: Activity) => {
    markAsRead(activity.id);
    router.push("/employee/complaints");
  };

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

        {/* Page heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow-sm lg:hidden"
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
                Notifications
              </h1>

              {unreadCount > 0 && (
                <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700">
                  {unreadCount} unread
                </span>
              )}
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Stay updated on complaint activity in your department.
            </p>
          </div>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Mark all as read
          </button>
        </div>

        {/* Notification summary */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Total activity</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {activities.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Unread</p>
            <p className="mt-2 text-2xl font-bold text-violet-700">
              {unreadCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Resolved activity</p>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {
                activities.filter(
                  (activity) =>
                    activity.status.toUpperCase() === "RESOLVED"
                ).length
              }
            </p>
          </div>
        </div>

        {/* Recent activity */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">
                Recent Activity
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Latest complaint updates from your department.
              </p>
            </div>

            <div className="w-full sm:w-64">
              <CustomSelect
                value={filter}
                onChange={setFilter}
                placeholder="Filter activity"
                variant="light"
                options={[
                  { label: "All activity", value: "ALL" },
                  { label: "Unread", value: "UNREAD" },
                  { label: "Needs action", value: "PENDING" },
                  { label: "Resolved", value: "RESOLVED" },
                ]}
              />
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-xl border border-rose-200 bg-rose-50 p-4">
              <p className="text-sm text-rose-700">{error}</p>
              <button
                type="button"
                onClick={fetchComplaints}
                className="mt-2 text-sm font-semibold text-rose-700 underline"
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-violet-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading activity...
              </p>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
                  />
                </svg>
              </div>

              <h3 className="mt-4 font-semibold text-slate-800">
                No activity found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                There are no notifications matching this filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredActivities.map((activity) => {
                const details = getStatusDetails(activity.status);
                const isRead = readIds.includes(activity.id);

                return (
                  <div
                    key={activity.id}
                    className={`flex gap-4 px-5 py-4 transition hover:bg-slate-50 ${
                      !isRead ? "bg-violet-50/30" : ""
                    }`}
                  >
                    <div className="relative flex shrink-0 flex-col items-center">
                      <span
                        className={`mt-1 h-3 w-3 rounded-full ${details.dot}`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {activity.title}
                        </h3>

                        {!isRead && (
                          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
                            New
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {details.description}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>Complaint #{activity.complaintId}</span>
                        {activity.department && (
  <>
    <span>·</span>
    <span>{activity.department}</span>
  </>
)}
                        <span>·</span>
                        <span>{formatDate(activity.date)}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end justify-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${details.color}`}
                      >
                        {activity.status.replace(/_/g, " ")}
                      </span>

                      <button
                        type="button"
                        onClick={() => openComplaint(activity)}
                        className="text-xs font-semibold text-violet-700 hover:text-violet-900"
                      >
                        View complaints
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <p className="mt-4 text-xs leading-5 text-slate-400">
          This page currently displays activity derived from the latest
          complaint records. Read/unread state is stored only in this page
          session; persistent notifications require a dedicated backend
          notification system.
        </p>
      </div>
    </main>
  </div>
);
}