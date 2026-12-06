
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "../../components/Sidebar";
import ComplaintList from "../../components/ComplaintList";
import ImagePreviewModal from "../../components/ImagePreviewModal";
import { API_BASE, parseAttachments } from "../../utils";
import type {
  ActiveTab,
  Complaint,
  DepartmentResponse,
  EmployeeUser,
} from "../../types";

export default function ResolvedComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [employee, setEmployee] = useState<EmployeeUser | null>(null);
  const [departmentName, setDepartmentName] = useState("Department");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("RESOLVED");

  const [selectedStatuses, setSelectedStatuses] = useState<
    Record<number, string>
  >({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [savingIds, setSavingIds] = useState<number[]>([]);
  const [messages, setMessages] = useState<Record<number, string>>({});

  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const loadedAttachments = useRef<Set<string>>(new Set());

  const fetchComplaints = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);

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
        throw new Error("Failed to fetch department complaints.");
      }

      const data: DepartmentResponse = await response.json();

      setComplaints(Array.isArray(data.complaints) ? data.complaints : []);

      const department =
        typeof data.department === "string"
          ? data.department
          : data.department?.name;

      if (department || data.department_name) {
        setDepartmentName(department || data.department_name || "Department");
      }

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
          : "Something went wrong while loading complaints."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints(true);

    const interval = window.setInterval(() => {
      fetchComplaints(false);
    }, 10000);

    return () => window.clearInterval(interval);
  }, [fetchComplaints]);

  const resolvedComplaints = useMemo(
    () =>
      complaints.filter(
        (complaint) =>
          complaint.status?.toUpperCase() === "RESOLVED"
      ),
    [complaints]
  );

  const filteredComplaints = useMemo(() => {
    switch (activeTab) {
      case "ALL":
        return complaints;
      case "PENDING":
        return complaints.filter((complaint) =>
          ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "REOPENED"].includes(
            complaint.status?.toUpperCase()
          )
        );
      case "IN_PROGRESS":
        return complaints.filter(
          (complaint) =>
            complaint.status?.toUpperCase() === "IN_PROGRESS"
        );
      case "RESOLVED":
      default:
        return resolvedComplaints;
    }
  }, [activeTab, complaints, resolvedComplaints]);

  const handleStatusChange = (id: number, status: string) => {
    setSelectedStatuses((prev) => ({
      ...prev,
      [id]: status,
    }));
  };

  const handleNoteChange = (id: number, note: string) => {
    setNotes((prev) => ({
      ...prev,
      [id]: note,
    }));
  };

  const handleUpdateStatus = async (id: number) => {
    const status = selectedStatuses[id];

    if (!status) {
      setMessages((prev) => ({
        ...prev,
        [id]: "Please select a status.",
      }));
      return;
    }

    setSavingIds((prev) => [...prev, id]);

    try {
      const response = await fetch(
        `${API_BASE}/api/complaints/department/${id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
            note: notes[id] || "",
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to update complaint status.");
      }

      setMessages((prev) => ({
        ...prev,
        [id]: "Complaint status updated successfully.",
      }));

      await fetchComplaints(false);
    } catch (err) {
      setMessages((prev) => ({
        ...prev,
        [id]:
          err instanceof Error
            ? err.message
            : "Unable to update complaint status.",
      }));
    } finally {
      setSavingIds((prev) => prev.filter((item) => item !== id));
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadAttachments = async () => {
      const attachments = complaints.flatMap((complaint) =>
        parseAttachments(complaint.attachments).map((attachment) => ({
          complaintId: complaint.id,
          attachmentId: attachment.id,
        }))
      );

      for (const attachment of attachments) {
        const key = `${attachment.complaintId}-${attachment.attachmentId}`;

        if (loadedAttachments.current.has(key)) continue;

        loadedAttachments.current.add(key);

        try {
          const response = await fetch(
            `${API_BASE}/api/complaints/${attachment.complaintId}/attachments/${attachment.attachmentId}`,
            {
              credentials: "include",
            }
          );

          if (!response.ok) {
            throw new Error("Unable to load attachment.");
          }

          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);

          if (cancelled) {
            URL.revokeObjectURL(objectUrl);
            return;
          }

          setImageUrls((prev) => ({
            ...prev,
            [key]: objectUrl,
          }));
        } catch {
          loadedAttachments.current.delete(key);

          if (!cancelled) {
            setImageErrors((prev) => ({
              ...prev,
              [key]: true,
            }));
          }
        }
      }
    };

    if (complaints.length > 0) {
      loadAttachments();
    }

    return () => {
      cancelled = true;
    };
  }, [complaints]);

  useEffect(() => {
    return () => {
      Object.values(imageUrls).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [imageUrls]);

  const handleRetry = () => {
    fetchComplaints(true);
  };

  const employeeName =
    employee?.full_name || employee?.name || "Employee";


return (
  <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F6FB]">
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
          <div className="min-w-0">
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

              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Resolved Complaints
              </h1>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              View complaints that have been successfully resolved.
            </p>
          </div>

          <div className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
            {resolvedComplaints.length} Resolved
          </div>
        </div>

        {/* Complaints queue */}
        <ComplaintList
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          error={error}
          loading={loading}
          filteredComplaints={filteredComplaints}
          onRetry={handleRetry}
          selectedStatuses={selectedStatuses}
          onStatusChange={handleStatusChange}
          notes={notes}
          onNoteChange={handleNoteChange}
          savingIds={savingIds}
          messages={messages}
          onUpdateStatus={handleUpdateStatus}
          imageUrls={imageUrls}
          imageErrors={imageErrors}
          onPreviewImage={setPreviewImage}
        />
      </div>
    </main>

    <ImagePreviewModal
      previewImage={previewImage}
      onClose={() => setPreviewImage(null)}
    />
  </div>
);
}