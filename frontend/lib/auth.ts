export type User = {
  id: number;
  email: string;
};

// `next export` produces a static site with no rewrites/proxy support, so in
// dev (next dev on :3000) requests go straight to the FastAPI dev server;
// in the built/Docker app both are served from the same origin (:8000).
function apiBase(): string {
  if (typeof window !== "undefined" && window.location.port === "3000") {
    return "http://localhost:8000";
  }
  return "";
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export function signup(email: string, password: string): Promise<User> {
  return request<User>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function signin(email: string, password: string): Promise<User> {
  return request<User>("/api/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function signout(): Promise<void> {
  return request<void>("/api/auth/signout", { method: "POST" });
}

export function me(): Promise<User> {
  return request<User>("/api/auth/me");
}
