
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5001";

function redirectToLogin() {
  if (typeof window !== "undefined") {
    window.location.replace("/");
  }
}

export async function citizenFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (typeof window === "undefined") {
    throw new Error("This request must run in the browser.");
  }

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  if (isFormData) {
    // Let the browser generate multipart/form-data and its boundary.
    headers.delete("Content-Type");
  } else if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    redirectToLogin();
    throw new Error("Your session has expired. Please sign in again.");
  }

  if (response.status === 403) {
    throw new Error(
      data.message || "You do not have permission to perform this action."
    );
  }

  if (!response.ok) {
    throw new Error(
      data.message || "The request could not be completed."
    );
  }

  return data as T;
}

export async function logoutCitizen() {
  await citizenFetch("/api/auth/logout", {
    method: "POST",
  });

  redirectToLogin();
}
