
"use client";

import type { Citizen } from "@/lib/admin/types";
import { formatDate } from "@/lib/admin/utils";

type Props = {
  citizens: Citizen[];
  loading: boolean;
  error: string;
};

export default function RecentCitizens({
  citizens,
  loading,
  error,
}: Props) {
  const getStatusStyle = (status: string) => {
    if (status === "ACTIVE") {
      return "border-[#dce4f5] bg-[#f1f4fb] text-[#334d91]";
    }

    return "border-[#eadfc9] bg-[#faf6ed] text-[#947343]";
  };

  const getInitial = (name: string) =>
    (name || "?").trim().charAt(0).toUpperCase();

  return (
    <section
      aria-label="Recent citizens"
      className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-[#e8ebf1] bg-white shadow-[0_8px_30px_-24px_rgba(16,24,45,0.2)] sm:mt-8"
    >
      {/* Heading */}
      <div className="flex flex-col gap-3 border-b border-[#edf0f4] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="h-5 w-[3px] rounded-full bg-[#c5a66b]" />

            <h2 className="text-lg font-bold tracking-tight text-[#10182d]">
              Recent citizens
            </h2>

            <span className="rounded-md bg-[#f2f4f9] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#687795]">
              Registrations
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-[#8993a5] sm:text-sm">
            The latest citizen accounts registered on UrbanSaathi.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-[#e8ebf1] bg-[#f8f9fc] px-3 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#526ba5]" />

          <span className="text-xs font-semibold tabular-nums text-[#334d91]">
            {citizens.length.toLocaleString()}{" "}
            {citizens.length === 1 ? "record" : "records"}
          </span>
        </div>
      </div>

      {/* Error */}
      {error && citizens.length > 0 && (
        <p
          role="status"
          className="mx-4 mt-4 rounded-xl border border-[#eadfc9] bg-[#faf6ed] p-3 text-xs leading-5 text-[#947343] sm:mx-6"
        >
          {error}
        </p>
      )}

      {/* Desktop and tablet table */}
      <div className="hidden min-w-0 sm:block">
        <div className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#edf0f4] bg-[#f8f9fc]">
                <th
                  scope="col"
                  className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8993a5] sm:px-6"
                >
                  Citizen
                </th>

                <th
                  scope="col"
                  className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8993a5]"
                >
                  Email address
                </th>

                <th
                  scope="col"
                  className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8993a5]"
                >
                  Status
                </th>

                <th
                  scope="col"
                  className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8993a5]"
                >
                  Registered
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#edf0f4]">
              {loading && citizens.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-14 text-center text-sm text-[#8993a5]"
                  >
                    <span className="mx-auto mb-3 block h-6 w-6 animate-spin rounded-full border-2 border-[#e1e6f0] border-t-[#334d91]" />
                    Loading registrations...
                  </td>
                </tr>
              ) : citizens.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-14 text-center text-sm text-[#8993a5]"
                  >
                    {error || "No citizen registrations found yet."}
                  </td>
                </tr>
              ) : (
                citizens.map((citizen) => (
                  <tr
                    key={citizen.userId}
                    className="transition-colors duration-150 hover:bg-[#f8f9fc]"
                  >
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e1e6f0] bg-[#f2f4f9] text-sm font-bold text-[#334d91]"
                        >
                          {getInitial(citizen.fullName)}
                        </span>

                        <div className="min-w-0">
                          <p className="break-words font-semibold text-[#26334e]">
                            {citizen.fullName}
                          </p>

                          <p className="mt-1 text-[10px] font-medium text-[#929bad]">
                            ID #{citizen.userId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="max-w-xs break-all px-5 py-4 text-xs text-[#68758d]">
                      {citizen.email}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${getStatusStyle(
                          citizen.status
                        )}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            citizen.status === "ACTIVE"
                              ? "bg-[#526ba5]"
                              : "bg-[#c5a66b]"
                          }`}
                        />
                        {citizen.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-[#78849a]">
                      {formatDate(citizen.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile citizen cards */}
      <div className="space-y-3 p-3 sm:hidden">
        {loading && citizens.length === 0 ? (
          <div
            role="status"
            className="rounded-xl border border-[#e8ebf1] bg-[#f8f9fc] p-6 text-center text-sm text-[#8993a5]"
          >
            <span className="mx-auto mb-3 block h-6 w-6 animate-spin rounded-full border-2 border-[#e1e6f0] border-t-[#334d91]" />
            Loading registrations...
          </div>
        ) : citizens.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#dfe4ed] bg-[#f8f9fc] p-6 text-center text-sm text-[#8993a5]">
            {error || "No citizen registrations found yet."}
          </div>
        ) : (
          citizens.map((citizen) => (
            <article
              key={citizen.userId}
              className="rounded-xl border border-[#e8ebf1] bg-white p-3.5 transition-colors hover:bg-[#f8f9fc]"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#e1e6f0] bg-[#f2f4f9] text-sm font-bold text-[#334d91]"
                >
                  {getInitial(citizen.fullName)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-[#26334e]">
                        {citizen.fullName}
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-[#929bad]">
                        ID #{citizen.userId}
                      </p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[9px] font-bold ${getStatusStyle(
                        citizen.status
                      )}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          citizen.status === "ACTIVE"
                            ? "bg-[#526ba5]"
                            : "bg-[#c5a66b]"
                        }`}
                      />
                      {citizen.status}
                    </span>
                  </div>

                  <p className="mt-3 break-all text-xs leading-5 text-[#68758d]">
                    {citizen.email}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#edf0f4] pt-2.5">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-[#929bad]">
                      Registered
                    </span>

                    <span className="text-[11px] font-semibold text-[#78849a]">
                      {formatDate(citizen.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="border-t border-[#edf0f4] px-4 py-3 sm:px-6">
        <p className="text-[10px] leading-5 text-[#929bad]">
          Citizen registration records from your connected database.
        </p>
      </div>
    </section>
  );
}
