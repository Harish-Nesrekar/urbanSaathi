
export type CivicStats = {
  activeCitizens: number;
  activeEmployees: number;
  totalComplaints: number | null;
  resolvedComplaints: number | null;
};

export async function fetchCivicStats(): Promise<CivicStats> {
  const response = await fetch("/api/stats", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to load civic statistics");
  }

  return response.json() as Promise<CivicStats>;
}
