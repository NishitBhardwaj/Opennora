// Central API client for Social web. Talks to the shared Opennora backend
// (apps/api) at /api/v1. Auth token is stored in localStorage by the auth store.

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:5000/api/v1";

export type ApiError = { message: string; status: number };

export class ApiClient {
  constructor(private base: string = API_BASE) {}

  private async request<T>(
    path: string,
    options: RequestInit & { token?: string | null } = {},
  ): Promise<T> {
    const { token, headers, ...rest } = options;
    const authToken =
      token ?? (typeof window !== "undefined" ? localStorage.getItem("onn.token") : null);

    const res = await fetch(`${this.base}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw { message: body?.message ?? res.statusText, status: res.status } as ApiError;
    }
    return res.json() as Promise<T>;
  }

  get<T>(path: string, token?: string | null) {
    return this.request<T>(path, { method: "GET", token });
  }
  post<T>(path: string, body?: unknown, token?: string | null) {
    return this.request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
      token,
    });
  }
  put<T>(path: string, body?: unknown, token?: string | null) {
    return this.request<T>(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
      token,
    });
  }
  patch<T>(path: string, body?: unknown, token?: string | null) {
    return this.request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
      token,
    });
  }
  delete<T>(path: string, token?: string | null) {
    return this.request<T>(path, { method: "DELETE", token });
  }
}

export const api = new ApiClient();
