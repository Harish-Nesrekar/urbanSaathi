"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CitizenLayout from "../../components/citizen/CitizenLayout";
import { API_BASE, citizenFetch } from "../../../lib/citizen-api";

type ComplaintAttachment = {
  id: number;
  mime_type?: string;
  mimeType?: string;
};

type Complaint = {
  id: number;
  complaint_number?: string;
  title: string;
  description: string;
  department_name?: string;
department?: string;
  priority: string;
  status: string;
  address?: string | null;
  created_at: string;
  attachments?: ComplaintAttachment[];
};

type Attachment = {
  id: number;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  created_at: string;
};

type HistoryItem = {
  id: number;
  previous_status: string | null;
  new_status: string;
  changed_by_user_id: number | null;
  changed_by_name: string | null;
  note: string | null;
  created_at: string;
};

type ComplaintDetails = Complaint & {
  latitude?: number | null;
  longitude?: number | null;
  updated_at?: string;
  resolved_at?: string | null;
  citizen_name?: string;
  citizen_email?: string;
  assigned_admin_name?: string | null;
};

type DetailsResponse = {
  complaint: ComplaintDetails;
  attachments: Attachment[];
  history: HistoryItem[];
};

function statusClass(status: string) {
  switch (status.toUpperCase()) {
    case "RESOLVED":
      return "border-[#d9bd86] bg-[#faf5e9] text-[#72552c]";
    case "REJECTED":
      return "border-[#f1c9c5] bg-[#fff5f4] text-[#a13227]";
    case "IN_PROGRESS":
      return "border-[#d8c9df] bg-[#f6f0f8] text-[#62465f]";
    case "ASSIGNED":
    case "UNDER_REVIEW":
      return "border-[#e8d8b8] bg-[#fbf6eb] text-[#85632f]";
    default:
      return "border-[#e8dfd2] bg-[#faf7f2] text-[#746879]";
  }
}

function ComplaintCard({
  complaint,
  onViewDetails,
}: {
  complaint: Complaint;
  onViewDetails: (complaint: Complaint) => void;
}) {
  const date = new Date(complaint.created_at);
  const [imageUrls, setImageUrls] = useState<{ id: number; url: string }[]>([]);
  const [imageError, setImageError] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const objectUrls: string[] = [];

    async function loadImages() {
      setImageError(false);
      setImageUrls([]);

      const attachments = complaint.attachments || [];
      if (attachments.length === 0) return;

      try {
        const results = await Promise.all(
          attachments.map(async (attachment) => {
            const response = await fetch(
              `${API_BASE}/api/complaints/${complaint.id}/attachments/${attachment.id}`,
              {
                credentials: "include",
                cache: "no-store",
              }
            );

            if (!response.ok) {
              throw new Error("Unable to load complaint images.");
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            objectUrls.push(url);

            return { id: attachment.id, url };
          })
        );

        if (cancelled) {
          objectUrls.forEach((url) => URL.revokeObjectURL(url));
          return;
        }

        setImageUrls(results);
      } catch {
        if (!cancelled) setImageError(true);
        objectUrls.forEach((url) => URL.revokeObjectURL(url));
      }
    }

    void loadImages();

    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [complaint.id, complaint.attachments]);

  useEffect(() => {
    if (!previewUrl) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setPreviewUrl(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [previewUrl]);

  return (
    <>
      <article className="group flex flex-col justify-between rounded-3xl border border-[#e8dfd2] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d9bd86] hover:shadow-md">
        <div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#938895]">
                {complaint.complaint_number || `Complaint #${complaint.id}`}
              </span>

              <h3 className="mt-1 break-words text-lg font-bold text-[#302438]">
                {complaint.title}
              </h3>
            </div>

            <span
              className={`w-fit shrink-0 rounded-full border px-3.5 py-1 text-xs font-bold ${statusClass(
                complaint.status
              )}`}
            >
              {complaint.status.replaceAll("_", " ")}
            </span>
          </div>

          <p className="mt-2.5 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#746879]">
            {complaint.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#e8dfd2] bg-[#faf7f2] px-3 py-1.5 text-xs font-semibold text-[#62465f]">
              <span>🏷️</span>
              {complaint.department_name || complaint.department || "Department unavailable"}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#eee5da] bg-[#fcfaf7] px-3 py-1.5 text-xs font-semibold text-[#746879]">
              <span>⚡</span>
              {complaint.priority} priority
            </span>
          </div>

          {complaint.address && (
            <p className="mt-3 flex items-start gap-1.5 text-xs text-[#746879]">
              <span className="shrink-0 text-sm">📍</span>
              <span className="break-words">{complaint.address}</span>
            </p>
          )}

          {(complaint.attachments?.length ?? 0) > 0 && (
            <div className="mt-4 border-t border-[#eee5da] pt-3.5">
              <span className="text-xs font-bold text-[#62465f]">
                Attached photos ({complaint.attachments?.length})
              </span>

              {imageError && (
                <p className="mt-1 text-xs text-amber-700">
                  Could not load images. Please check your connection.
                </p>
              )}

              <div className="mt-2 flex flex-wrap gap-2.5">
                {imageUrls.map((image) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setPreviewUrl(image.url)}
                    className="group/img relative overflow-hidden rounded-xl border border-[#e8dfd2] bg-[#faf7f2] shadow-sm transition hover:border-[#76566f]"
                    aria-label="View attached photo"
                  >
                    <img
                      src={image.url}
                      alt={`Photo attached to complaint ${complaint.id}`}
                      className="h-20 w-24 object-cover transition-transform duration-200 group-hover/img:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-[#eee5da] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#938895]">
              Submitted:{" "}
              {Number.isNaN(date.getTime())
                ? "Date unavailable"
                : date.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
            </span>

            <button
              type="button"
              onClick={() => onViewDetails(complaint)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#76566f] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#62465f]"
            >
              <span>View details</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </article>

      {previewUrl && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewUrl(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Attached photo preview"
        >
          <button
            type="button"
            onClick={() => setPreviewUrl(null)}
            className="absolute right-5 top-5 rounded-full bg-white/20 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/30"
          >
            ✕ Close
          </button>

          <img
            src={previewUrl}
            alt="Full size complaint attachment"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

export default function ComplaintsPage() {
  const [items, setItems] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<"ALL" | "OPEN" | "RESOLVED" | "REJECTED">("ALL");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [details, setDetails] = useState<DetailsResponse | null>(null);
  const [detailsBusy, setDetailsBusy] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [imageUrls, setImageUrls] = useState<Record<number, string>>({});
  const [imageError, setImageError] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const data = await citizenFetch<{ complaints: Complaint[] }>(
        "/api/complaints/my"
      );
      setItems(data.complaints || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load complaints.");
    } finally {
      setBusy(false);
    }
  }, []);

  const openDetails = async (complaint: Complaint) => {
    setSelected(complaint);
    setDetails(null);
    setDetailsError("");
    setImageError("");
    setDetailsBusy(true);

    try {
      const data = await citizenFetch<DetailsResponse>(
        `/api/complaints/${complaint.id}`
      );
      setDetails(data);
    } catch (err) {
      setDetailsError(
        err instanceof Error ? err.message : "Unable to load complaint details."
      );
    } finally {
      setDetailsBusy(false);
    }
  };

  useEffect(() => {
    void load();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 15000);
    return () => window.clearInterval(id);
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];

    async function loadImages() {
      if (!details || !selected) return;

      const nextUrls: Record<number, string> = {};

      for (const attachment of details.attachments) {
        try {
          const response = await fetch(
            `${API_BASE}/api/complaints/${selected.id}/attachments/${attachment.id}`,
            {
              credentials: "include",
              cache: "no-store",
            }
          );

          if (!response.ok) {
            throw new Error(`Unable to load image (${response.status}).`);
          }

          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          urls.push(url);
          nextUrls[attachment.id] = url;
        } catch {
          if (!cancelled) {
            setImageError("One or more complaint images could not be loaded.");
          }
        }
      }

      if (!cancelled) {
        setImageUrls(nextUrls);
      } else {
        urls.forEach((url) => URL.revokeObjectURL(url));
      }
    }

    setImageUrls({});
    setImageError("");
    void loadImages();

    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [details, selected]);

  const filtered = items.filter((complaint) => {
    const status = complaint.status?.toUpperCase() || "";
    if (filter === "RESOLVED") return status === "RESOLVED";
    if (filter === "REJECTED") return status === "REJECTED";
    if (filter === "OPEN") return status !== "RESOLVED" && status !== "REJECTED";
    return true;
  });

  const closeDetails = () => {
    setSelected(null);
    setDetails(null);
    setImageUrls({});
  };

  return (
    <CitizenLayout>
      <div className="space-y-6 text-[#302438]">
        <section className="relative overflow-hidden rounded-3xl border border-[#e8dfd2] bg-gradient-to-br from-[#302438] via-[#49364b] to-[#76566f] px-6 py-7 text-[#fffaf2] shadow-sm sm:px-8 sm:py-9">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-[#d9bd86]/25" />
          <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-[#d9bd86]/10 blur-2xl" />
          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d9bd86]/40 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ead8b5]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d9bd86]" />
                Citizen service desk
              </span>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                My Complaints
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#e6dce5] sm:text-base">
                Stay informed, follow every update, and see how your civic concerns are progressing.
              </p>
            </div>
            <Link
              href="/citizen/report"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#d9bd86] px-5 text-sm font-bold text-[#302438] shadow-sm transition hover:bg-[#ead8b5]"
            >
              + Report an issue
            </Link>
          </div>
        </section>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9a7138]">
              Your activity
            </p>
            <p className="mt-1 text-sm text-[#746879]">
              Filter your reports by their latest status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-2 text-[11px] font-semibold text-[#938895]">
              <span className="h-2 w-2 rounded-full bg-[#9a7138]" />
              Auto-updating
            </span>
            {(["ALL", "OPEN", "RESOLVED", "REJECTED"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  filter === tab
                    ? "bg-[#76566f] text-white shadow-sm"
                    : "border border-[#e8dfd2] bg-white text-[#746879] hover:bg-[#faf7f2]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {busy && items.length === 0 ? (
          <div className="flex items-center justify-center rounded-3xl border border-[#e8dfd2] bg-white p-12 text-[#746879]">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#eee5da] border-t-[#76566f]" />
            <span className="ml-3 text-sm font-semibold">
              Loading your complaints…
            </span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#e8dfd2] bg-white p-10 text-center sm:p-14">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#faf5e9] text-2xl text-[#9a7138]">
              📋
            </div>
            <h3 className="mt-4 font-bold text-[#302438]">
              {items.length === 0
                ? "No complaints yet"
                : `No ${filter.toLowerCase()} complaints`}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#746879]">
              When you submit a civic issue, tracking updates and timeline details will display here.
            </p>
            <Link
              href="/citizen/report"
              className="mt-5 inline-flex rounded-xl bg-[#76566f] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#62465f]"
            >
              ＋ Report an issue
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {filtered.map((complaint) => (
              <ComplaintCard
                key={complaint.id}
                complaint={complaint}
                onViewDetails={openDetails}
              />
            ))}
          </div>
        )}

        {selected && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onClick={closeDetails}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="complaint-details-title"
              className="my-8 w-full max-w-3xl rounded-3xl border border-[#e8dfd2] bg-white p-6 shadow-2xl sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#eee5da] pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9a7138]">
                    {selected.complaint_number || `Complaint #${selected.id}`}
                  </span>
                  <h2
                    id="complaint-details-title"
                    className="mt-1 text-2xl font-black text-[#302438]"
                  >
                    Complaint Details
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeDetails}
                  aria-label="Close complaint details"
                  className="rounded-xl border border-[#e8dfd2] p-2 text-sm font-bold text-[#746879] transition hover:bg-[#faf7f2]"
                >
                  ✕
                </button>
              </div>

              {detailsBusy ? (
                <div className="flex items-center justify-center py-14 text-sm text-[#746879]">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#eee5da] border-t-[#76566f]" />
                  <span className="ml-3 font-semibold">
                    Loading complaint details…
                  </span>
                </div>
              ) : detailsError ? (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-800"
                >
                  {detailsError}
                </div>
              ) : details ? (
                <div className="mt-6 max-h-[75vh] space-y-7 overflow-y-auto pr-1">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-xl font-bold text-[#302438]">
                        {details.complaint.title}
                      </h3>
                      <span
                        className={`rounded-full border px-3.5 py-1 text-xs font-bold ${statusClass(
                          details.complaint.status
                        )}`}
                      >
                        {details.complaint.status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#746879]">
                      {details.complaint.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-xl border border-[#e8dfd2] bg-[#faf7f2] px-3 py-1.5 text-xs font-bold text-[#62465f]">
                        {details.complaint.department_name || details.complaint.department || "Department unavailable"}
                      </span>
                      <span className="rounded-xl border border-[#eee5da] bg-[#fcfaf7] px-3 py-1.5 text-xs font-bold text-[#746879]">
                        {details.complaint.priority} priority
                      </span>
                    </div>

                    {details.complaint.address && (
                      <p className="mt-3 break-words text-sm text-[#746879]">
                        📍{" "}
                        <span className="font-semibold text-[#44354a]">
                          Location:
                        </span>{" "}
                        {details.complaint.address}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#938895]">
                      <span>
                        Submitted:{" "}
                        {new Date(details.complaint.created_at).toLocaleString(
                          "en-IN"
                        )}
                      </span>
                      {details.complaint.resolved_at && (
                        <span>
                          Resolved:{" "}
                          {new Date(details.complaint.resolved_at).toLocaleString(
                            "en-IN"
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-[#eee5da] pt-5">
                    <h3 className="text-base font-bold text-[#302438]">
                      Attached Images
                    </h3>

                    {details.attachments.length === 0 ? (
                      <p className="mt-2 text-sm text-[#938895]">
                        No images attached to this complaint.
                      </p>
                    ) : (
                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {details.attachments.map((attachment) => (
                          <div
                            key={attachment.id}
                            className="overflow-hidden rounded-2xl border border-[#e8dfd2] bg-[#faf7f2]"
                          >
                            {imageUrls[attachment.id] ? (
                              <a
                                href={imageUrls[attachment.id]}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <img
                                  src={imageUrls[attachment.id]}
                                  alt={attachment.file_name}
                                  className="h-48 w-full object-cover transition-transform hover:scale-[1.02]"
                                />
                              </a>
                            ) : (
                              <div className="flex h-44 items-center justify-center text-xs text-[#938895]">
                                Loading image…
                              </div>
                            )}
                            <p className="truncate p-2.5 text-xs text-[#746879]">
                              {attachment.file_name}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {imageError && (
                      <p role="alert" className="mt-2 text-xs font-semibold text-red-700">
                        {imageError}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#eee5da] pt-5">
                    <h3 className="text-base font-bold text-[#302438]">
                      Status Timeline
                    </h3>

                    {details.history.length === 0 ? (
                      <p className="mt-2 text-sm text-[#938895]">
                        No status transitions recorded yet.
                      </p>
                    ) : (
                      <ol className="mt-4 space-y-4">
                        {details.history.map((entry) => (
                          <li key={entry.id} className="relative pl-6">
                            <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-[#d9bd86] ring-4 ring-[#faf5e9]" />
                            <p className="font-bold text-[#44354a]">
                              {entry.previous_status
                                ? `${entry.previous_status.replaceAll("_", " ")} → `
                                : ""}
                              {entry.new_status.replaceAll("_", " ")}
                            </p>
                            <p className="text-xs text-[#938895]">
                              {new Date(entry.created_at).toLocaleString("en-IN")}
                              {entry.changed_by_name
                                ? ` · By: ${entry.changed_by_name}`
                                : ""}
                            </p>
                            {entry.note && (
                              <p className="mt-1.5 text-sm text-[#746879]">
                                {entry.note}
                              </p>
                            )}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              ) : null}
            </section>
          </div>
        )}
      </div>
    </CitizenLayout>
  );
}
