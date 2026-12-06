
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Sidebar from "../../components/Sidebar";
import ComplaintList from "../../components/ComplaintList";
import ImagePreviewModal from "../../components/ImagePreviewModal";

import { API_BASE, parseAttachments } from "../../utils";
import {
  ActiveTab,
  Complaint,
  DepartmentResponse,
} from "../../types";

export default function InProgressPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [departmentName, setDepartmentName] = useState("Department");
  const [employeeName, setEmployeeName] = useState("Employee");

  const [activeTab, setActiveTab] =
    useState<ActiveTab>("IN_PROGRESS");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [selectedStatuses, setSelectedStatuses] = useState<
    Record<number, string>
  >({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [savingIds, setSavingIds] = useState<number[]>([]);
  const [messages, setMessages] = useState<Record<number, string>>({});

  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const loadedAttachments = useRef(new Set<string>());
  const objectUrls = useRef<string[]>([]);

  // Fetch department complaints.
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
        throw new Error(
          response.status === 401
            ? "Your session has expired. Please sign in again."
            : "Unable to load department complaints."
        );
      }

      const data: DepartmentResponse = await response.json();

      const complaintData = Array.isArray(data.complaints)
        ? data.complaints
        : [];

      setComplaints(complaintData);

      const department =
        typeof data.department === "object"
          ? data.department?.name
          : data.department;

      setDepartmentName(
        department || data.department_name || "Department"
      );

      setEmployeeName(data.employee?.full_name || "Employee");

      setSelectedStatuses((previous) => {
        const updated = { ...previous };

        complaintData.forEach((complaint) => {
          if (!(complaint.id in updated)) {
            updated[complaint.id] =
              complaint.status || "UNDER_REVIEW";
          }
        });

        return updated;
      });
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
    fetchComplaints();
  }, [fetchComplaints]);

  // Automatic refresh every 10 seconds.
  useEffect(() => {
    const interval = window.setInterval(fetchComplaints, 10000);
    return () => window.clearInterval(interval);
  }, [fetchComplaints]);

  // Load complaint attachments.
  useEffect(() => {
    let cancelled = false;

    const loadAttachments = async () => {
      for (const complaint of complaints) {
        const attachments = parseAttachments(complaint.attachments);

        for (const attachment of attachments) {
          const key = `${complaint.id}-${attachment.id}`;

          if (loadedAttachments.current.has(key)) continue;

          loadedAttachments.current.add(key);

          try {
            const response = await fetch(
              `${API_BASE}/api/complaints/${complaint.id}/attachments/${attachment.id}`,
              {
                credentials: "include",
                cache: "no-store",
              }
            );

            if (!response.ok) {
              throw new Error("Unable to load attachment");
            }

            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);

            if (cancelled) {
              URL.revokeObjectURL(objectUrl);
              continue;
            }

            objectUrls.current.push(objectUrl);

            setImageUrls((previous) => ({
              ...previous,
              [key]: objectUrl,
            }));
          } catch {
            if (!cancelled) {
              setImageErrors((previous) => ({
                ...previous,
                [key]: true,
              }));
            }
          }
        }
      }
    };

    loadAttachments();

    return () => {
      cancelled = true;
    };
  }, [complaints]);

  // Clean up attachment URLs.
  useEffect(() => {
    return () => {
      objectUrls.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    };
  }, []);

  // Only IN_PROGRESS complaints belong on this page.
  const inProgressComplaints = useMemo(() => {
    return complaints.filter(
      (complaint) =>
        (complaint.status || "").toUpperCase() === "IN_PROGRESS"
    );
  }, [complaints]);

  // Complaint list filters.
  const filteredComplaints = useMemo(() => {
    switch (activeTab) {
      case "ALL":
        return complaints;

      case "PENDING":
        return complaints.filter((complaint) =>
          ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "REOPENED"].includes(
            (complaint.status || "").toUpperCase()
          )
        );

      case "RESOLVED":
        return complaints.filter(
          (complaint) =>
            (complaint.status || "").toUpperCase() === "RESOLVED"
        );

      case "IN_PROGRESS":
      default:
        return inProgressComplaints;
    }
  }, [complaints, activeTab, inProgressComplaints]);

  const handleStatusChange = (id: number, status: string) => {
    setSelectedStatuses((previous) => ({
      ...previous,
      [id]: status,
    }));

    setMessages((previous) => ({
      ...previous,
      [id]: "",
    }));
  };

  const handleNoteChange = (id: number, note: string) => {
    setNotes((previous) => ({
      ...previous,
      [id]: note,
    }));
  };

  // Save complaint status and progress note.
  const handleUpdateStatus = async (id: number) => {
    const status = selectedStatuses[id];
    if (!status) return;

    setSavingIds((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );

    setMessages((previous) => ({
      ...previous,
      [id]: "",
    }));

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

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update complaint status."
        );
      }

      setMessages((previous) => ({
        ...previous,
        [id]: "Status updated successfully.",
      }));

      setNotes((previous) => ({
        ...previous,
        [id]: "",
      }));

      await fetchComplaints();
    } catch (err) {
      setMessages((previous) => ({
        ...previous,
        [id]:
          err instanceof Error
            ? err.message
            : "Unable to update complaint.",
      }));
    } finally {
      setSavingIds((previous) =>
        previous.filter((savingId) => savingId !== id)
      );
    }
  };


return (
  <div className="min-h-screen w-full overflow-x-hidden bg-[#F1F4F9] text-[#17243B]">
    <Sidebar
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
      sidebarCollapsed={sidebarCollapsed}
      setSidebarCollapsed={setSidebarCollapsed}
      departmentName={departmentName}
      employeeName={employeeName}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    <main
      className={`min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out ${
        sidebarCollapsed ? "lg:ml-[82px]" : "lg:ml-[252px]"
      }`}
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-6">

        {/* Page heading */}
        <header className="mb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7045CF]">
            Employee Workspace
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-black tracking-tight text-[#17243B] sm:text-3xl">
              In Progress
            </h1>

            <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {inProgressComplaints.length} active
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Track ongoing work and update the progress of active complaints.
          </p>
        </header>

        {/* Complaints queue */}
        <ComplaintList
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          error={error}
          loading={loading}
          filteredComplaints={filteredComplaints}
          onRetry={fetchComplaints}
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