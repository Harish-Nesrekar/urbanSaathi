"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { citizenFetch } from "@/lib/citizen-api";

const LocationPicker = dynamic(
  () => import("@/app/citizen/dashboard/locationPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center gap-3 p-6 text-sm text-[#5B6B76]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#DDE2DF] border-t-teal-700" />
        Loading map…
      </div>
    ),
  }
);

type Department = {
  id: number;
  name: string;
  description?: string | null;
};
type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

// Full class strings so Tailwind can see them
const priorities: {
  value: Priority;
  label: string;
  detail: string;
  selected: string;
  bar: string;
  chip: string;
  dot: string;
}[] = [
  { value: "LOW", label: "Low", detail: "Routine maintenance", selected: "border-emerald-600 bg-emerald-50", bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  { value: "MEDIUM", label: "Medium", detail: "Needs attention", selected: "border-amber-500 bg-amber-50", bar: "bg-amber-500", chip: "bg-amber-50 text-amber-900", dot: "bg-amber-500" },
  { value: "HIGH", label: "High", detail: "Resolve soon", selected: "border-orange-600 bg-orange-50", bar: "bg-orange-500", chip: "bg-orange-50 text-orange-900", dot: "bg-orange-500" },
  { value: "URGENT", label: "Urgent", detail: "Safety hazard", selected: "border-red-600 bg-red-50", bar: "bg-red-600", chip: "bg-red-50 text-red-800", dot: "bg-red-600" },
];

const departmentVisuals: Record<string, { icon: string; hint: string }> = {
  drainage: { icon: "🌊", hint: "Drains, sewage & waterlogging" },
  sewerage: { icon: "🌊", hint: "Drains, sewage & waterlogging" },
  electrical: { icon: "💡", hint: "Streetlights & public wiring" },
  lighting: { icon: "💡", hint: "Streetlights & public wiring" },
  garbage: { icon: "♻️", hint: "Waste collection & cleanliness" },
  waste: { icon: "♻️", hint: "Waste collection & cleanliness" },
  roads: { icon: "🛣️", hint: "Roads, potholes & footpaths" },
  infrastructure: { icon: "🛣️", hint: "Roads, potholes & footpaths" },
  water: { icon: "🚰", hint: "Water supply & pipeline leaks" },
};

function getDepartmentVisual(name: string) {
  const normalized = name.toLowerCase();
  const match = Object.entries(departmentVisuals).find(([key]) => normalized.includes(key));
  return match?.[1] ?? { icon: "🏛️", hint: "Municipal services & civic support" };
}

const inputClass =
  "mt-2 w-full rounded-xl border border-[#C5CEC9] bg-white px-4 py-3 text-base text-[#14222B] outline-none transition placeholder:text-[#8A9AA4] focus:border-teal-700 focus:ring-4 focus:ring-teal-700/15";
const labelClass = "block text-sm font-medium text-[#14222B]";
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function StepHeader({ n, title, hint, done }: { n: number; title: string; hint: string; done: boolean }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors duration-300 ${
          done ? "bg-teal-700 text-white" : "bg-[#E8ECE9] text-[#14222B]"
        }`}
      >
        {done ? <CheckIcon /> : n}
      </span>
      <div>
        <h3 className="text-lg font-semibold leading-8 tracking-tight">{title}</h3>
        <p className="-mt-1 text-sm text-[#5B6B76]">{hint}</p>
      </div>
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[76px] w-[76px] shrink-0" role="img" aria-label={`Form ${value}% complete`}>
      <svg viewBox="0 0 76 76" className="-rotate-90">
        <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="6" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="#2DD4BF"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / 100}
          className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-lg font-semibold tabular-nums">{value}%</span>
    </div>
  );
}

export default function ComplaintForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [mapOpen, setMapOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);

  const selectedDepartment = departments.find(
    (department) => String(department.id) === departmentId
  );
  const selectedVisual = selectedDepartment ? getDepartmentVisual(selectedDepartment.name) : null;
  const activePriority = priorities.find((p) => p.value === priority) ?? priorities[1];
  const hasPin = latitude !== null && longitude !== null;

  const checklist = [
    { label: "Department", done: Boolean(departmentId) },
    { label: "Title", done: Boolean(title.trim()) },
    { label: "Description", done: Boolean(description.trim()) },
    { label: "Location", done: Boolean(address.trim() || hasPin) },
  ];
  const completedSteps = checklist.filter((c) => c.done).length;
  const completion = Math.round((completedSteps / checklist.length) * 100);
  const missingRequired = checklist.slice(0, 3).filter((c) => !c.done).map((c) => c.label.toLowerCase());

  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);

  useEffect(() => {
    return () => previews.forEach((p) => URL.revokeObjectURL(p.url));
  }, [previews]);

  useEffect(() => {
    let cancelled = false;

    citizenFetch<{ departments: Department[] }>("/api/complaints/departments")
      .then((data) => {
        if (!cancelled) setDepartments(data.departments ?? []);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Unable to load departments.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDepartments(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // The submit button is far from the top of the form, so bring errors and success into view
  useEffect(() => {
    if (error || message) noticeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error, message]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (
      !departmentId ||
      !departments.some((department) => String(department.id) === departmentId)
    ) {
      setError("Please choose a valid department.");
      return;
    }
    if (!title.trim() || !description.trim()) {
      setError("Please enter a complaint title and detailed description.");
      return;
    }
    if (files.length > 3) {
      setError("You can attach up to 3 images only.");
      return;
    }

    setBusy(true);
    try {
      const data = await citizenFetch<{
        complaint: { id: number; complaintNumber?: string; departmentId?: number };
      }>("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          departmentId: Number(departmentId),
          priority,
          address: address.trim() || null,
          latitude,
          longitude,
        }),
      });

      if (files.length > 0 && data.complaint?.id) {
        const form = new FormData();
        files.forEach((file) => form.append("images", file));
        await citizenFetch(`/api/complaints/${data.complaint.id}/attachments`, { method: "POST", body: form });
      }

      setMessage(`Complaint ${data.complaint?.complaintNumber || ""} submitted successfully.`);
      setTitle("");
      setDescription("");
      setDepartmentId("");
      setPriority("MEDIUM");
      setAddress("");
      setLatitude(null);
      setLongitude(null);
      setFiles([]);
      setMapOpen(false);
      if (fileRef.current) fileRef.current.value = "";
      onSubmitted?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to submit your complaint.");
    } finally {
      setBusy(false);
    }
  }

  // Photos now add up to the limit, so people can pick or drop them one at a time
  function handleFiles(picked: File[]) {
    if (picked.length === 0) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const merged = [...files, ...picked];

    if (merged.length > 3 || merged.some((f) => !validTypes.includes(f.type) || f.size > 5 * 1024 * 1024)) {
      setError("Choose up to 3 JPG, PNG or WebP images, each 5 MB or smaller.");
      return;
    }
    setError("");
    setFiles(merged);
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
    if (fileRef.current) fileRef.current.value = "";
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("Location isn't available on this device. Try the map instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setError("");
        setLocating(false);
      },
      () => {
        setError("We couldn't get your location. Allow location access, or pin it on the map.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="text-[#14222B]">
      {/* Hero */}
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#14222B] px-6 py-7 text-white sm:px-10 sm:py-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-teal-300">UrbanSaathi · Citizen services</p>
          <h2 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            See a problem? Report it in two minutes.
          </h2>
          <p className="mt-3 text-base text-[#B4C2BE]">
            Pick the department, describe what you see, and pin the spot. Your city team gets it straight away.
          </p>
        </div>
        <ProgressRing value={completion} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <form id="complaint-form" onSubmit={submit} className="min-w-0 rounded-3xl border border-[#DDE2DF] bg-white">
          <div ref={noticeRef} className="scroll-mt-24 empty:hidden">
            {error && (
              <div role="alert" className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 sm:m-8 sm:mb-0">
                {error}
              </div>
            )}
            {message && (
              <div role="status" className="m-5 rounded-xl border border-teal-200 bg-teal-50 p-5 text-teal-950 sm:m-8 sm:mb-0">
                <p className="flex items-center gap-2 text-lg font-semibold">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-teal-700 text-white">
                    <CheckIcon />
                  </span>
                  Complaint submitted
                </p>
                <p className="mt-1 text-sm">{message}</p>
                <a className="mt-3 inline-flex text-sm font-semibold underline underline-offset-4" href="/citizen/complaints">
                  Track it in My Complaints →
                </a>
              </div>
            )}
          </div>

          {/* 1 · Department */}
          <section className="p-5 sm:p-8">
            <StepHeader
              n={1}
              title="Which department should handle it?"
              hint="Choose the municipal department responsible for your complaint."
              done={Boolean(departmentId)}
            />

            {loadingDepartments ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#EEF1EF]" />
                ))}
              </div>
            ) : departments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#C5CEC9] p-5 text-sm text-[#5B6B76]">
                No active departments are available. Please contact the administrator.
              </div>
            ) : (
              <div role="radiogroup" aria-label="Department" className="grid gap-3 sm:grid-cols-2">
                {departments.map((department) => {
                  const visual = getDepartmentVisual(department.name);
                  const selected = departmentId === String(department.id);

                  return (
                    <button
                      key={department.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setDepartmentId(String(department.id));
                        setError("");
                      }}
                      className={`flex min-h-[96px] items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${focusRing} ${
                        selected
                          ? "border-teal-700 bg-teal-50"
                          : "border-[#E1E6E3] bg-white hover:border-[#9FB0AC]"
                      }`}
                    >
                      <span className="text-3xl leading-none" aria-hidden="true">
                        {visual.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold leading-5">
                          {department.name}
                        </span>
                        <span className="mt-1 block text-sm leading-5 text-[#5B6B76]">
                          {department.description || visual.hint}
                        </span>
                      </span>
                      {selected && (
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-700 text-white">
                          <CheckIcon />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2 · Describe */}
          <section className="border-t border-[#E8ECE9] p-5 sm:p-8">
            <StepHeader n={2} title="What's happening?" hint="A clear title and a few details help the team act faster." done={Boolean(title.trim() && description.trim())} />

            <div className="space-y-5">
              <label className={labelClass}>
                Title
                <input
                  className={inputClass}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={150}
                  placeholder="e.g. Streetlight not working near the bus stop"
                  required
                />
                <span className="mt-1.5 block text-right text-xs font-normal tabular-nums text-[#5B6B76]">{title.length}/150</span>
              </label>

              <label className={labelClass}>
                Details
                <textarea
                  className={`${inputClass} min-h-36 resize-y leading-6`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={10000}
                  required
                  placeholder="What happened? When did you notice it? Mention landmarks or anything that helps the team find it."
                />
                <span className="mt-1.5 block text-right text-xs font-normal tabular-nums text-[#5B6B76]">
                  {description.length.toLocaleString()}/10,000
                </span>
              </label>
            </div>
          </section>

          {/* 3 · Priority */}
          <section className="border-t border-[#E8ECE9] p-5 sm:p-8">
            <StepHeader n={3} title="How urgent is it?" hint="Mark Urgent only for safety hazards." done />

            <div role="radiogroup" aria-label="Priority" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {priorities.map((item) => {
                const selected = priority === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPriority(item.value)}
                    className={`rounded-2xl border-2 p-3.5 text-left transition-colors ${focusRing} ${
                      selected ? item.selected : "border-[#E1E6E3] bg-white hover:border-[#9FB0AC]"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-base font-semibold">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} aria-hidden="true" />
                      {item.label}
                    </span>
                    <span className="mt-1 block text-xs leading-4 text-[#5B6B76]">{item.detail}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4 · Location + photos */}
          <section className="border-t border-[#E8ECE9] p-5 sm:p-8">
            <StepHeader n={4} title="Where is it?" hint="Add a landmark, drop a pin, and attach photos if you can." done={checklist[3].done} />

            <label className={labelClass}>
              Address or landmark
              <input
                className={inputClass}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                maxLength={500}
                placeholder="Street, area, building or landmark"
              />
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className={`inline-flex h-11 items-center gap-2 rounded-xl bg-[#14222B] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#23384A] disabled:opacity-60 ${focusRing}`}
              >
                {locating && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                {locating ? "Finding you…" : "Use my current location"}
              </button>
              <button
                type="button"
                onClick={() => setMapOpen((v) => !v)}
                aria-expanded={mapOpen}
                className={`inline-flex h-11 items-center rounded-xl border border-[#C5CEC9] bg-white px-4 text-sm font-semibold transition-colors hover:bg-[#F5F6F4] ${focusRing}`}
              >
                {mapOpen ? "Hide map" : "Pin on map"}
              </button>
            </div>

            {hasPin && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-950">
                <span>
                  📍 Pinned at {latitude!.toFixed(5)}, {longitude!.toFixed(5)}
                </span>
                <button
                  type="button"
                  className={`font-semibold underline underline-offset-4 ${focusRing}`}
                  onClick={() => {
                    setLatitude(null);
                    setLongitude(null);
                  }}
                >
                  Remove pin
                </button>
              </div>
            )}

            {mapOpen && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-[#DDE2DF]">
                <LocationPicker
                  latitude={latitude}
                  longitude={longitude}
                  onLocationSelect={(lat: number, lng: number) => {
                    setLatitude(lat);
                    setLongitude(lng);
                  }}
                  onPlaceSelect={(place: string) => setAddress(place || address)}
                />
              </div>
            )}

            {/* Photos */}
            <div className="mt-7">
              <p className={labelClass}>
                Photos <span className="font-normal text-[#5B6B76]">(optional · up to 3, 5 MB each)</span>
              </p>

              <label
                htmlFor="complaint-photos"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFiles(Array.from(e.dataTransfer.files));
                }}
                className={`mt-2 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-700 ${
                  dragging ? "border-teal-700 bg-teal-50" : "border-[#C5CEC9] bg-[#FAFBFA] hover:border-teal-700"
                }`}
              >
                <span className="text-base font-semibold">Tap to add photos</span>
                <span className="text-sm text-[#5B6B76]">or drag and drop · JPG, PNG, WebP</span>
                <input
                  id="complaint-photos"
                  ref={fileRef}
                  className="sr-only"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={files.length >= 3}
                  onChange={(e) => {
                    handleFiles(Array.from(e.target.files || []));
                    e.target.value = "";
                  }}
                />
              </label>

              {previews.length > 0 && (
                <ul className="mt-4 grid grid-cols-3 gap-3">
                  {previews.map(({ file, url }, index) => (
                    <li key={`${file.name}-${file.lastModified}-${index}`} className="relative overflow-hidden rounded-xl border border-[#DDE2DF]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={file.name} className="h-28 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        aria-label={`Remove ${file.name}`}
                        className={`absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-[#14222B]/80 text-white hover:bg-[#14222B] ${focusRing}`}
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                          <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Submit: sticks to the bottom on phones */}
          <div className="sticky bottom-0 rounded-b-3xl border-t border-[#E8ECE9] bg-white/95 p-4 sm:p-8 lg:static">
            <button
              type="submit"
              disabled={busy || loadingDepartments || departments.length === 0}
              className={`inline-flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-teal-700 px-6 text-base font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
            >
              {busy ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Submitting…
                </>
              ) : (
                "Submit complaint"
              )}
            </button>
            <p className="mt-2 text-center text-sm text-[#5B6B76]" aria-live="polite">
              {missingRequired.length > 0
                ? `Still needed: ${missingRequired.join(", ")}`
                : "Ready to send to the department."}
            </p>
          </div>
        </form>

        {/* Live ticket preview (desktop) */}
        <aside className="hidden space-y-4 lg:sticky lg:top-6 lg:block" aria-label="Live preview of your complaint">
          <div className="flex items-center gap-2 px-1 text-sm font-medium text-[#5B6B76]">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600" />
            </span>
            Live preview
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#DDE2DF] bg-white shadow-sm">
            <div className={`h-1.5 transition-colors duration-300 ${activePriority.bar}`} />
            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF1EF] px-3 py-1 text-xs font-medium">
                  <span aria-hidden="true">{selectedVisual?.icon ?? "🏛️"}</span>
                  {selectedDepartment?.name ?? "Choose department"}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-300 ${activePriority.chip}`}>
                  {activePriority.label}
                </span>
              </div>

              <p className={`break-words text-lg font-semibold leading-snug ${title.trim() ? "" : "text-[#9FB0AC]"}`}>
                {title.trim() || "Your title appears here"}
              </p>
              <p className={`line-clamp-3 break-words text-sm leading-6 ${description.trim() ? "text-[#33434D]" : "text-[#9FB0AC]"}`}>
                {description.trim() || "Your description appears here as you type."}
              </p>

              <p className="flex items-start gap-2 text-sm text-[#33434D]">
                <span aria-hidden="true">📍</span>
                <span className={address.trim() || hasPin ? "" : "text-[#9FB0AC]"}>
                  {address.trim() || (hasPin ? "Pinned on map" : "No location yet")}
                </span>
              </p>

              {previews.length > 0 && (
                <div className="flex gap-2">
                  {previews.map(({ url, file }) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={url} src={url} alt="" className="h-14 w-14 rounded-lg object-cover" title={file.name} />
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-dashed border-[#DDE2DF] bg-[#FAFBFA] px-5 py-3 text-xs text-[#5B6B76]">
              Draft · not submitted yet
            </div>
          </div>

          <ul className="space-y-2 rounded-2xl border border-[#DDE2DF] bg-white p-5">
            {checklist.map((item) => (
              <li key={item.label} className="flex items-center gap-3 text-sm">
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full border-2 transition-colors duration-300 ${
                    item.done ? "border-teal-700 bg-teal-700 text-white" : "border-[#C5CEC9] text-transparent"
                  }`}
                >
                  <CheckIcon className="h-3 w-3" />
                </span>
                <span className={item.done ? "font-medium" : "text-[#5B6B76]"}>{item.label}</span>
              </li>
            ))}
          </ul>

          <a href="/citizen/complaints" className={`block px-1 text-sm font-medium text-teal-800 underline underline-offset-4 ${focusRing}`}>
            Already reported something? Track it →
          </a>
        </aside>
      </div>
    </div>
  );
}