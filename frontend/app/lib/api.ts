export type ApiUser = {
  id: number;
  name: string;
  email: string;
};

export type TaskPriority = "low" | "medium" | "high";

export type ApiTask = {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
  priority: TaskPriority;
  due_date: string | null;
};

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

function getErrorMessage(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "The request could not be completed.";

  const body = payload as { message?: unknown; errors?: unknown };
  if (typeof body.message === "string") return body.message;

  if (body.errors && typeof body.errors === "object") {
    const firstError = Object.values(body.errors).flat()[0];
    if (typeof firstError === "string") return firstError;
  }

  return "The request could not be completed.";
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api/${path}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });

  let payload: unknown;
  if (response.status !== 204) {
    const contentType = response.headers.get("content-type") ?? "";
    payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
  }

  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload), response.status);
  }

  return payload as T;
}
