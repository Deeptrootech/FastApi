// One place for the API prefix, token, and error handling.
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  const token = sessionStorage.getItem("access_token");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch("/api/v1" + path, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the server. Check that FastAPI is running.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) {
      sessionStorage.removeItem("access_token");
      window.dispatchEvent(new Event("session-expired"));
    }
    const detail = body?.detail;
    const message = Array.isArray(detail)
      ? detail.map((error: { msg: string }) => error.msg).join(". ")
      : typeof detail === "string" ? detail : "Request failed. Please try again.";
    throw new Error(message);
  }
  return body as T;
}

export function post<T>(path: string, data: unknown) {
  return request<T>(path, { method: "POST", body: JSON.stringify(data) });
}
