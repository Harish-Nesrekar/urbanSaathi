
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  createEmployee,
  fetchDepartments,
  fetchEmployees,
} from "@/lib/admin/api";

import type {
  AdminDepartment,
  AdminEmployee,
  CreateEmployeeInput,
} from "@/lib/admin/types";

const emptyForm: CreateEmployeeInput = {
  full_name: "",
  email: "",
  password: "",
  department_id: 0,
};

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export default function WorkerManagement() {
  const [employees, setEmployees] = useState<AdminEmployee[]>([]);
  const [departments, setDepartments] = useState<AdminDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateEmployeeInput>(emptyForm);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [employeeData, departmentData] = await Promise.all([
        fetchEmployees(),
        fetchDepartments(),
      ]);

      setEmployees(employeeData);
      setDepartments(departmentData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load employee information.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    return employees.filter((employee) => {
      const matchesDepartment =
        departmentFilter === "ALL" ||
        employee.departmentId === Number(departmentFilter);

      const matchesSearch =
        !query ||
        employee.fullName.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query) ||
        employee.employeeCode.toLowerCase().includes(query);

      return matchesDepartment && matchesSearch;
    });
  }, [employees, search, departmentFilter]);

  async function handleCreateEmployee(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.department_id) {
      setError("Please select a department.");
      return;
    }

    setSaving(true);

    try {
      const result = await createEmployee(form);

      setSuccess(result.message || "Employee created successfully.");
      setForm(emptyForm);
      setShowForm(false);

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create employee.",
      );
    } finally {
      setSaving(false);
    }
  }

  const activeEmployees = employees.filter(
    (employee) =>
      employee.isActive && employee.accountStatus === "ACTIVE",
  ).length;

  const inactiveEmployees = employees.length - activeEmployees;

  const summaryCards = [
    {
      label: "Total employees",
      value: employees.length,
      icon: "▤",
      style: "border-[#dce3f1] bg-[#eef2fa] text-[#334D91]",
    },
    {
      label: "Active employees",
      value: activeEmployees,
      icon: "✓",
      style: "border-[#dce3f1] bg-[#eef2fa] text-[#334D91]",
    },
    {
      label: "Inactive employees",
      value: inactiveEmployees,
      icon: "◷",
      style: "border-[#eadfc9] bg-[#faf5e9] text-[#92723D]",
    },
  ];

  return (
    <section
      id="worker-management"
      className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F4F6FA] p-4 shadow-[0_12px_35px_-28px_rgba(12,20,40,0.3)] sm:rounded-3xl sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex rounded-full border border-[#C5A66B]/40 bg-[#C5A66B]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#92723D]">
            Workforce administration
          </span>

          <h2 className="mt-3 text-xl font-bold tracking-tight text-[#10182D] sm:text-2xl">
            Worker Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Create employee accounts and monitor municipal workforce records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="min-h-10 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#334D91] transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A66B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowForm((value) => !value);
              setError("");
              setSuccess("");
            }}
            className="min-h-10 rounded-xl bg-[#334D91] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263e7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A66B] focus-visible:ring-offset-2"
          >
            {showForm ? "Cancel" : "+ Add employee"}
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <article
            key={card.label}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_5px_20px_-18px_rgba(12,20,40,0.3)]"
          >
            <div>
              <p className="text-sm font-medium text-slate-500">
                {card.label}
              </p>

              <p className="mt-2 text-3xl font-bold tracking-tight text-[#10182D]">
                {card.value.toLocaleString("en-IN")}
              </p>
            </div>

            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-lg ${card.style}`}
              aria-hidden="true"
            >
              {card.icon}
            </span>
          </article>
        ))}
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-[#C5A66B]/40 bg-[#C5A66B]/10 p-4 text-sm font-medium text-[#80632F]"
        >
          {success}
        </div>
      )}

      {/* Create employee form */}
      {showForm && (
        <form
          onSubmit={handleCreateEmployee}
          className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-[#10182D]">
                Create employee account
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Enter the employee details and assign a department.
              </p>
            </div>

            <span className="hidden h-10 w-10 items-center justify-center rounded-xl border border-[#C5A66B]/40 bg-[#C5A66B]/10 text-[#92723D] sm:flex">
              +
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[#263653]">
              Full name
              <input
                required
                maxLength={100}
                value={form.full_name}
                onChange={(event) =>
                  setForm({ ...form, full_name: event.target.value })
                }
                autoComplete="name"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8F9FC] px-3 py-3 text-sm text-[#10182D] outline-none transition focus:border-[#334D91] focus:ring-2 focus:ring-[#334D91]/10"
                placeholder="Employee full name"
              />
            </label>

            <label className="block text-sm font-semibold text-[#263653]">
              Email address
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                autoComplete="email"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8F9FC] px-3 py-3 text-sm text-[#10182D] outline-none transition focus:border-[#334D91] focus:ring-2 focus:ring-[#334D91]/10"
                placeholder="employee@example.com"
              />
            </label>

            <label className="block text-sm font-semibold text-[#263653]">
              Temporary password
              <input
                required
                type="password"
                minLength={8}
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8F9FC] px-3 py-3 text-sm text-[#10182D] outline-none transition focus:border-[#334D91] focus:ring-2 focus:ring-[#334D91]/10"
                placeholder="Enter temporary password"
              />
              <span className="mt-1 block text-xs font-normal leading-5 text-slate-500">
                At least 8 characters, with uppercase, lowercase, number and
                special character; no spaces.
              </span>
            </label>

            <label className="block text-sm font-semibold text-[#263653]">
              Department
              <select
                required
                value={form.department_id || ""}
                onChange={(event) =>
                  setForm({
                    ...form,
                    department_id: Number(event.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8F9FC] px-3 py-3 text-sm text-[#10182D] outline-none transition focus:border-[#334D91] focus:ring-2 focus:ring-[#334D91]/10"
              >
                <option value="">Select a department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>

              {departments.length === 0 && (
                <span className="mt-1 block text-xs font-normal text-amber-700">
                  Create a department before adding an employee.
                </span>
              )}
            </label>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm);
              }}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || departments.length === 0}
              className="min-h-10 rounded-xl bg-[#334D91] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263e7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A66B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create employee"}
            </button>
          </div>
        </form>
      )}

      {/* Search and department filter */}
      <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_260px]">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email, or employee code..."
          aria-label="Search employees"
          className="min-w-0 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#10182D] outline-none transition focus:border-[#334D91] focus:ring-2 focus:ring-[#334D91]/10"
        />

        <select
          value={departmentFilter}
          onChange={(event) => setDepartmentFilter(event.target.value)}
          aria-label="Filter employees by department"
          className="min-w-0 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-[#10182D] outline-none transition focus:border-[#334D91] focus:ring-2 focus:ring-[#334D91]/10"
        >
          <option value="ALL">All departments</option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>
      </div>

      {/* Employee records */}
      {loading ? (
        <div
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
          role="status"
        >
          Loading employees...
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C5A66B]/40 bg-[#C5A66B]/10 text-xl text-[#92723D]">
            ▤
          </div>

          <p className="mt-4 font-semibold text-[#10182D]">
            {employees.length === 0
              ? "No employees have been added yet."
              : "No employees match your search."}
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Add an employee or change your search filters.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-5 hidden overflow-hidden rounded-2xl border border-slate-200 bg-white sm:block">
            <div className="overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-[#10182D] text-[10px] uppercase tracking-[0.12em] text-slate-300">
                  <tr>
                    <th className="px-4 py-4 font-semibold">Employee</th>
                    <th className="px-4 py-4 font-semibold">Department</th>
                    <th className="px-4 py-4 font-semibold">Complaints</th>
                    <th className="px-4 py-4 font-semibold">Account status</th>
                    <th className="px-4 py-4 font-semibold">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.map((employee) => (
                    <tr
                      key={employee.employeeId}
                      className="transition-colors hover:bg-[#F4F6FA]"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-[#10182D]">
                          {employee.fullName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {employee.email}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#334D91]">
                          {employee.employeeCode}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {employee.departmentName}
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium text-[#10182D]">
                          {employee.activeComplaints} active
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {employee.resolvedComplaints} resolved
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                            employee.isActive &&
                            employee.accountStatus === "ACTIVE"
                              ? "border-[#dce3f1] bg-[#eef2fa] text-[#334D91]"
                              : "border-[#eadfc9] bg-[#faf5e9] text-[#92723D]"
                          }`}
                        >
                          {employee.isActive
                            ? employee.accountStatus
                            : "INACTIVE"}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-slate-500">
                        {formatDate(employee.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile employee cards */}
          <div className="mt-5 space-y-3 sm:hidden">
            {filteredEmployees.map((employee) => (
              <article
                key={employee.employeeId}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-[#10182D]">
                      {employee.fullName}
                    </p>

                    <p className="mt-1 break-all text-xs text-slate-500">
                      {employee.email}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-[#334D91]">
                      {employee.employeeCode}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                      employee.isActive &&
                      employee.accountStatus === "ACTIVE"
                        ? "border-[#dce3f1] bg-[#eef2fa] text-[#334D91]"
                        : "border-[#eadfc9] bg-[#faf5e9] text-[#92723D]"
                    }`}
                  >
                    {employee.isActive
                      ? employee.accountStatus
                      : "INACTIVE"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-400">Department</p>
                    <p className="mt-1 break-words font-medium text-slate-700">
                      {employee.departmentName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Complaints</p>
                    <p className="mt-1 font-medium text-[#10182D]">
                      {employee.activeComplaints} active
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {employee.resolvedComplaints} resolved
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-xs text-slate-400">Joined</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {formatDate(employee.createdAt)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <p className="mt-4 text-xs leading-5 text-slate-400">
        Showing {filteredEmployees.length} of {employees.length} employees.
        Complaint counts are department-wide totals, not individually assigned
        employee workloads.
      </p>
    </section>
  );
}
