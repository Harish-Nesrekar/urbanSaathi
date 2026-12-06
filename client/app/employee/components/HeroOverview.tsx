"use client";

type HeroOverviewProps = {
  greeting: string;
  employeeName: string;
  departmentName: string;
  /** Optional: complaints waiting on this officer. */
  pendingCount?: number;
  loading?: boolean;
};

export default function HeroOverview({
  greeting,
  employeeName,
  departmentName,
  pendingCount,
  loading = false,
}: HeroOverviewProps) {
  const firstName = employeeName.trim().split(" ")[0] || employeeName;

  return (
    <section
      id="overview"
      className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3"
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#14222B] sm:text-3xl">
          {greeting}, {firstName}
        </h1>
        <p className="mt-1 text-sm text-[#5B6B76]">{departmentName}</p>
      </div>

      <div className="text-sm text-[#5B6B76] sm:text-right" aria-live="polite">
        {pendingCount !== undefined && (
          <p>
            {loading ? (
              "Loading complaints…"
            ) : (
              <>
                <span className="text-lg font-semibold text-[#14222B]">
                  {pendingCount}
                </span>{" "}
                {pendingCount === 1 ? "complaint needs" : "complaints need"} your
                action
              </>
            )}
          </p>
        )}
        <p className="mt-0.5 flex items-center gap-1.5 text-xs sm:justify-end">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-600" aria-hidden="true" />
          Updates automatically every 10 seconds
        </p>
      </div>
    </section>
  );
}