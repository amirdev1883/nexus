export type Preferences = {
  theme?: string;
  accent?: string;
  motion?: boolean;
  density?: string;
  effects?: boolean;
  sound?: boolean;
  rewards?: boolean;
  layout?: Record<string, { rank: number; size: string }>;
  hide?: string[];
  [key: string]: unknown;
};
export interface Profile {
  name: string;
  zone: string;
  boundary: string;
  preferences: Preferences;
  version: number;
}
export async function api<T = unknown>(
  path: string,
  data?: object,
  key = crypto.randomUUID(),
): Promise<T> {
  const csrf = document.cookie.match(/(?:^|; )nexus_csrf=([^;]+)/)?.[1] ?? "";
  const file = data instanceof FormData;
  const r = await fetch("/api/v1/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      "X-CSRFToken": csrf,
      "Idempotency-Key": key,
      ...(file ? {} : { "Content-Type": "application/json" }),
    },
    body: file ? data : data ? JSON.stringify(data) : undefined,
    cache: "no-store",
  });
  const result = await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 403 && path !== "auth/login") window.location.reload();
    throw new Error(
      (Array.isArray(result?.errors) && result.errors.length
        ? result.errors.join(" ")
        : result?.detail) ??
        (result
          ? Object.values(result).join(" ")
          : "Request failed. Please retry."),
    );
  }
  return result as T;
}
