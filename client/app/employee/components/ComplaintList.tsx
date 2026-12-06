"use client";

import { Dispatch, SetStateAction } from "react";
import { ActiveTab, Complaint } from "../types";
import ComplaintCard from "./ComplaintCard";

type ComplaintListProps = {
  activeTab: ActiveTab;
  setActiveTab: Dispatch<SetStateAction<ActiveTab>>;
  error: string;
  loading: boolean;
  filteredComplaints: Complaint[];
  onRetry: () => void;
  selectedStatuses: Record<number, string>;
  onStatusChange: (id: number, status: string) => void;
  notes: Record<number, string>;
  onNoteChange: (id: number, note: string) => void;
  savingIds: number[];
  messages: Record<number, string>;
  onUpdateStatus: (id: number) => void;
  imageUrls: Record<string, string>;
  imageErrors: Record<string, boolean>;
  onPreviewImage: (url: string) => void;
};

export default function ComplaintList({
  activeTab, setActiveTab, error, loading, filteredComplaints, onRetry,
  selectedStatuses, onStatusChange, notes, onNoteChange, savingIds,
  messages, onUpdateStatus, imageUrls, imageErrors, onPreviewImage,
}: ComplaintListProps) {
  const tabs: ActiveTab[] = ["ALL", "PENDING", "IN_PROGRESS", "RESOLVED"];

  return (
    <section id="complaints" className="scroll-mt-24 space-y-4">
      <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-xl font-black text-black">Department Complaints Management</h3>
          <p className="text-xs text-slate-400 sm:text-sm">
            Review citizen reports, inspect evidence, and update complaint progress.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === tab
                  ? "bg-[#c5a66b] text-[#0c1428] shadow-sm"
                  : "border border-white/10 bg-[#151f36] text-slate-300 hover:border-[#c5a66b]/40 hover:text-[#dfc28a]"
              }`}
            >
              {tab.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-5 text-sm text-rose-200">
          <p className="font-bold">Error loading complaints:</p>
          <p className="mt-1">{error}</p>
          <button type="button" onClick={onRetry} className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500">
            Retry connection
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-3xl border border-white/10 bg-[#151f36] p-14 text-sm text-slate-300">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-[#c5a66b]" />
          <span className="ml-3 font-semibold">Loading department complaints queue…</span>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-[#151f36] p-12 text-center">
          <span className="text-3xl text-[#dfc28a]">✓</span>
          <h4 className="mt-3 text-base font-bold text-white">No complaints found in this category</h4>
          <p className="mt-1 text-xs text-slate-400">There are currently no assigned reports for this filter.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredComplaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              selectedStatus={selectedStatuses[complaint.id] ?? complaint.status ?? "UNDER_REVIEW"}
              onStatusChange={onStatusChange}
              note={notes[complaint.id] || ""}
              onNoteChange={onNoteChange}
              isSaving={savingIds.includes(complaint.id)}
              message={messages[complaint.id]}
              onUpdateStatus={onUpdateStatus}
              imageUrls={imageUrls}
              imageErrors={imageErrors}
              onPreviewImage={onPreviewImage}
            />
          ))}
        </div>
      )}
    </section>
  );
}
