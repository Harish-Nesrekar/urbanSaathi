
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createDepartment,
  deleteDepartment,
  fetchDepartments,
  updateDepartment,
} from "@/lib/admin/api";
import type { AdminDepartment } from "@/lib/admin/types";

const emptyForm = {
  name: "",
  description: "",
};

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState<AdminDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchDepartments();
      setDepartments(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load departments.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleEdit(department: AdminDepartment) {
    setForm({
      name: department.name,
      description: department.description ?? "",
    });
    setEditingId(department.id);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const description = form.description.trim();

    if (!name) {
      setError("Department name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId !== null) {
        await updateDepartment(editingId, {
          name,
          description: description || null,
        });

        setSuccess("Department updated successfully.");
      } else {
        await createDepartment({
          name,
          description: description || null,
        });

        setSuccess("Department created successfully.");
      }

      resetForm();
      await loadDepartments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${editingId !== null ? "update" : "create"} department.`,
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(department: AdminDepartment) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${department.name}"?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDepartment(department.id);

      setSuccess(`${department.name} deleted successfully.`);

      if (editingId === department.id) {
        resetForm();
      }

      await loadDepartments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete department.",
      );
    }
  }

  return (
    <div className="space-y-7">
      {/* Page introduction */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#10182D] p-6 text-white shadow-[0_18px_45px_-25px_rgba(12,20,40,0.55)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[#C5A66B]/20" />
        <div className="pointer-events-none absolute -right-5 -top-12 h-44 w-44 rounded-full border border-[#C5A66B]/15" />

        <div className="relative max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C5A66B]">
            UrbanSaathi Administration
          </p>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Department Management
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-300">
            Create and maintain municipal departments responsible for
            handling citizen complaints.
          </p>
        </div>

        <div className="relative mt-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/10">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-5 w-5 text-[#D8BD87]"
            >
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 21v-4h4v4" />
            </svg>
          </div>

          <div>
            <p className="text-xs text-slate-400">Registered departments</p>
            <p className="text-xl font-semibold tabular-nums">
              {departments.length}
            </p>
          </div>
        </div>
      </section>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-[#D9C79F] bg-[#FBF8F0] px-4 py-3 text-sm text-[#766039]"
        >
          {success}
        </div>
      )}

      {/* Create / Edit form */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A7B43]">
              {editingId !== null ? "Update details" : "Department setup"}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-[#10182D]">
              {editingId !== null ? "Edit Department" : "Create Department"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {editingId !== null
                ? "Update the department information."
                : "Add a municipal department to UrbanSaathi."}
            </p>
          </div>

          <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-[#F4F6FA] text-[#334D91] sm:flex">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-5 w-5"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          <div>
            <label
              htmlFor="department-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Department Name <span className="text-red-500">*</span>
            </label>

            <input
              id="department-name"
              type="text"
              required
              maxLength={100}
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="e.g. Water Supply Department"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#10182D] outline-none transition placeholder:text-slate-400 focus:border-[#334D91] focus:ring-4 focus:ring-[#334D91]/10"
            />
          </div>

          <div>
            <label
              htmlFor="department-description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description
            </label>

            <textarea
              id="department-description"
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Describe the responsibilities of this department..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#10182D] outline-none transition placeholder:text-slate-400 focus:border-[#334D91] focus:ring-4 focus:ring-[#334D91]/10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#10182D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263B68] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Save Changes"
                  : "Create Department"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="min-h-11 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Department listing */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A7B43]">
              Municipal structure
            </p>
            <h3 className="mt-1 text-lg font-semibold text-[#10182D]">
              All Departments
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Manage the departments registered in the platform.
            </p>
          </div>

          <span className="rounded-full border border-[#E8DFC9] bg-[#FBF8F0] px-3 py-1.5 text-xs font-semibold text-[#80683E]">
            {departments.length} total
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 px-5 py-16 text-sm text-slate-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-[#334D91]" />
            Loading departments...
          </div>
        ) : departments.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F6FA] text-[#334D91]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-6 w-6"
              >
                <path d="M3 21h18M5 21V7l7-4 7 4v14" />
              </svg>
            </div>
            <h4 className="mt-4 text-sm font-semibold text-[#10182D]">
              No departments found
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Create your first department using the form above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {departments.map((department) => (
              <article
                key={department.id}
                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1F3F9] text-[#334D91]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-5 w-5"
                    >
                      <path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h.01M15 10h.01M9 14h.01M15 14h.01" />
                    </svg>
                  </div>

                  <div className="min-w-0">
                    <h4 className="break-words font-semibold text-[#10182D]">
                      {department.name}
                    </h4>

                    <p className="mt-1 text-sm leading-5 text-slate-500">
                      {department.description || "No description provided."}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-[#F4F6FA] px-2.5 py-1 text-xs font-medium text-slate-600">
                        {department.totalComplaints} total complaints
                      </span>
                      <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                        {department.activeComplaints} active
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {department.resolvedComplaints} resolved
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => handleEdit(department)}
                    className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-[#334D91] transition hover:border-[#334D91]/30 hover:bg-[#F1F3F9]"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(department)}
                    className="rounded-lg border border-red-200 px-3.5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
