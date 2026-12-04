"use client";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public issues?: { path: string; message: string }[],
  ) {
    super(message);
  }
}

/** Small JSON fetch wrapper used by client components. */
export async function api<T = unknown>(url: string, init: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const res = await fetch(url, {
    method: init.method ?? (init.body || init.form ? "POST" : "GET"),
    headers: init.form ? undefined : { "Content-Type": "application/json" },
    body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : undefined),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") window.location.href = "/login";
    const d = data as { error?: string; issues?: { path: string; message: string }[] };
    throw new ApiError(d.error ?? "Algo deu errado.", res.status, d.issues);
  }
  return data as T;
}

export function fillTemplate(text: string, vars: Record<string, string | undefined>) {
  return text.replace(/\{\{(\w+)\}\}/g, (m, k) => vars[k] || m);
}
