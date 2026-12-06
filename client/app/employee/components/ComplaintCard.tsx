
"use client";

import { Complaint } from "../types";
import {
  parseAttachments,
  statusClass,
  formatStatus,
  formatDate,
  statusOptions,
} from "../utils";

type ComplaintCardProps = {
  complaint: Complaint;
  selectedStatus: string;
  onStatusChange: (complaintId: number, status: string) => void;
  note: string;
  onNoteChange: (complaintId: number, note: string) => void;
  isSaving: boolean;
  message?: string;
  onUpdateStatus: (complaintId: number) => void;
  imageUrls: Record<string, string>;
  imageErrors: Record<string, boolean>;
  onPreviewImage: (url: string) => void;
};

const display = (value?: string | number | null) =>
  value === undefined || value === null || String(value).trim() === ""
    ? "Not provided"
    : String(value);

const formatIst = (value?: string) => {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return (
    new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(date) + " IST"
  );
};

function Detail({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-white/10 bg-[#0c1428]/70 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-100">
        {display(value)}
      </p>
    </div>
  );
}

export default function ComplaintCard({
  complaint,
  selectedStatus,
  onStatusChange,
  note,
  onNoteChange,
  isSaving,
  message,
  onUpdateStatus,
  imageUrls,
  imageErrors,
  onPreviewImage,
}: ComplaintCardProps) {
  const attachments = parseAttachments(complaint.attachments);

  // Citizen information
  const citizenName =
    complaint.citizen_name ||
    complaint.citizen?.full_name ||
    complaint.citizen?.name;

  const citizenId = complaint.citizen_id ?? complaint.citizen?.id;

  const citizenPhone =
    complaint.citizen_phone || complaint.citizen?.phone;

  const citizenEmail =
    complaint.citizen_email || complaint.citizen?.email;

  // Location information
  const coordinateObject =
    typeof complaint.coordinates === "object" &&
    complaint.coordinates !== null
      ? complaint.coordinates
      : undefined;

  const latitude = complaint.latitude ?? coordinateObject?.latitude;
  const longitude = complaint.longitude ?? coordinateObject?.longitude;

  const parsedLatitude =
    latitude !== undefined &&
    latitude !== null &&
    String(latitude).trim() !== ""
      ? Number(latitude)
      : null;

  const parsedLongitude =
    longitude !== undefined &&
    longitude !== null &&
    String(longitude).trim() !== ""
      ? Number(longitude)
      : null;

  const hasValidCoordinates =
    parsedLatitude !== null &&
    parsedLongitude !== null &&
    Number.isFinite(parsedLatitude) &&
    Number.isFinite(parsedLongitude) &&
    parsedLatitude >= -90 &&
    parsedLatitude <= 90 &&
    parsedLongitude >= -180 &&
    parsedLongitude <= 180;

  const address = complaint.address || complaint.location;

  const coordinates = hasValidCoordinates
    ? `${parsedLatitude}, ${parsedLongitude}`
    : typeof complaint.coordinates === "string"
      ? complaint.coordinates
      : undefined;

  // Prefer exact GPS coordinates when available.
  // Otherwise, search Google Maps using the reported address.
  const mapQuery = hasValidCoordinates
    ? `${parsedLatitude},${parsedLongitude}`
    : address?.trim();

  const mapUrl = mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        mapQuery
      )}`
    : null;

  return (
    <article className="overflow-hidden rounded-3xl border border-white/10 bg-[#151f36] shadow-xl shadow-black/10 transition hover:border-[#c5a66b]/40">
      {/* Complaint heading */}
      <div className="border-b border-white/10 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-[#c5a66b]/30 bg-[#c5a66b]/10 px-2.5 py-1 text-xs font-bold text-[#dfc28a]">
                Complaint #{complaint.id}
              </span>

              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${statusClass(
                  complaint.status
                )}`}
              >
                {formatStatus(complaint.status)}
              </span>
            </div>

            <h4 className="mt-3 text-lg font-bold text-white">
              {complaint.title ||
                complaint.department_name ||
                complaint.department ||
                `Complaint #${complaint.id}`}
            </h4>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
              {complaint.description || "Not provided"}
            </p>
          </div>

          <span className="shrink-0 text-xs font-semibold text-slate-400">
            Submitted: {formatIst(complaint.created_at)}
          </span>
        </div>

        {/* Complaint information */}
        <div className="mt-6">
          <h5 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#dfc28a]">
            Complaint information
          </h5>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Detail
              label="Department"
              value={complaint.department_name || complaint.department}
            />

            <Detail label="Priority" value={complaint.priority} />

            <Detail
              label="Current status"
              value={formatStatus(complaint.status)}
            />
          </div>
        </div>

        {/* Reported location */}
        <div className="mt-6 rounded-2xl border border-[#c5a66b]/25 bg-[#0c1428]/80 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c5a66b]/10 text-[#dfc28a]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
            </span>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#dfc28a]">
                Reported location
              </h5>

              <p className="mt-1 text-[11px] text-slate-400">
                Location provided by the citizen
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {/* Address */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Full address
              </p>

              <p className="mt-1 break-words text-sm font-medium leading-6 text-white">
                {address || "Address not provided"}
              </p>
            </div>

            {/* GPS coordinates */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                GPS coordinates
              </p>

              <p className="mt-1 break-all font-mono text-sm text-slate-200">
                {coordinates || "GPS coordinates not available"}
              </p>
            </div>

            {/* Google Maps link */}
            {mapUrl ? (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View complaint ${complaint.id} location on Google Maps`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#c5a66b] px-4 py-2.5 text-xs font-bold text-[#0c1428] transition hover:bg-[#dfc28a] focus:outline-none focus:ring-2 focus:ring-[#dfc28a] focus:ring-offset-2 focus:ring-offset-[#0c1428]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
                  />
                </svg>

                View location on Google Maps

                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <p className="text-xs text-amber-300">
                No address or GPS location was provided for this complaint.
              </p>
            )}
          </div>
        </div>

        {/* Citizen information */}
        <div className="mt-6">
          <h5 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#dfc28a]">
            Citizen information
          </h5>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Detail label="Citizen name" value={citizenName} />
            <Detail label="Citizen ID" value={citizenId} />
            <Detail label="Phone number" value={citizenPhone} />
            <Detail label="Email address" value={citizenEmail} />
          </div>

          <p className="mt-2 text-[11px] text-slate-500">
            Citizen details are shown only when returned by the authorized
            department API.
          </p>
        </div>

        {/* Timeline */}
        <div className="mt-6">
          <h5 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#dfc28a]">
            Timeline
          </h5>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Detail
              label="Submitted"
              value={formatIst(complaint.created_at)}
            />

            <Detail
              label="Last updated"
              value={formatIst(complaint.updated_at)}
            />

            <Detail
              label="Assigned"
              value={formatIst(complaint.assigned_at)}
            />

            <Detail
              label="Resolved"
              value={formatIst(complaint.resolved_at)}
            />

            <Detail
              label="Closed"
              value={formatIst(complaint.closed_at)}
            />

            <Detail
              label="Assigned employee"
              value={complaint.assigned_employee_name}
            />
          </div>
        </div>

        {/* Remarks and resolution notes */}
        {(complaint.remarks || complaint.resolution_notes) && (
          <div className="mt-4 rounded-xl border border-[#c5a66b]/20 bg-[#c5a66b]/5 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#dfc28a]">
              Remarks / resolution notes
            </p>

            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-200">
              {complaint.resolution_notes || complaint.remarks}
            </p>
          </div>
        )}
      </div>

      {/* Attached evidence */}
      <div className="border-b border-white/10 bg-[#111b31] p-5 sm:p-7">
        <h5 className="text-xs font-bold uppercase tracking-wider text-[#dfc28a]">
          Attached evidence ({attachments.length})
        </h5>

        {attachments.length === 0 ? (
          <p className="mt-2 text-xs text-slate-400">
            No attachments provided.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-3">
            {attachments.map((attachment) => {
              const key = `${complaint.id}-${attachment.id}`;
              const imageUrl = imageUrls[key];

              return (
                <div key={attachment.id}>
                  {imageUrl ? (
                    <button
                      type="button"
                      onClick={() => onPreviewImage(imageUrl)}
                      className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#0c1428] p-1 transition hover:border-[#c5a66b]"
                    >
                      <img
                        src={imageUrl}
                        alt={`Complaint ${complaint.id} attachment`}
                        className="h-28 w-36 rounded-xl object-cover transition duration-200 group-hover:scale-105"
                      />

                      <span className="block px-2 py-1 text-center text-[11px] font-bold text-[#dfc28a]">
                        Enlarge ↗
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-32 w-36 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0c1428] p-3 text-center">
                      <span className="text-xs text-slate-400">
                        {imageErrors[key] ? "Unavailable" : "Loading…"}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Triage and status action */}
      <div className="bg-[#151f36] p-5 sm:p-7">
        <h5 className="text-xs font-bold uppercase tracking-wider text-[#dfc28a]">
          Triage & status action
        </h5>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label
              htmlFor={`status-${complaint.id}`}
              className="mb-1.5 block text-xs font-bold text-slate-200"
            >
              Set stage
            </label>

            <select
              id={`status-${complaint.id}`}
              value={selectedStatus}
              onChange={(e) =>
                onStatusChange(complaint.id, e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-[#0c1428] px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-[#c5a66b] focus:ring-4 focus:ring-[#c5a66b]/10"
            >
              {statusOptions.map((st) => (
                <option key={st} value={st}>
                  {formatStatus(st)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`note-${complaint.id}`}
              className="mb-1.5 block text-xs font-bold text-slate-200"
            >
              Progress note / field observation (optional)
            </label>

            <textarea
              id={`note-${complaint.id}`}
              rows={2}
              maxLength={1000}
              value={note}
              onChange={(e) =>
                onNoteChange(complaint.id, e.target.value)
              }
              placeholder="Add inspection findings or work progress…"
              className="w-full rounded-xl border border-white/10 bg-[#0c1428] px-3.5 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#c5a66b] focus:ring-4 focus:ring-[#c5a66b]/10"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" className="text-xs font-semibold text-emerald-300">
            {message}
          </p>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => onUpdateStatus(complaint.id)}
            className="shrink-0 rounded-xl bg-[#c5a66b] px-5 py-2.5 text-xs font-bold text-[#0c1428] transition hover:bg-[#dfc28a] disabled:opacity-50"
          >
            {isSaving ? "Saving…" : "Commit status update →"}
          </button>
        </div>
      </div>
    </article>
  );
}
