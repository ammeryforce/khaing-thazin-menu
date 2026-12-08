"use client";

import { useEffect, useState } from "react";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function requestJson<T>(url: string, { body, ...init }: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    body,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    throw new ApiError(response.status, data?.error || "Can’t reach SmartDine. Please try again.");
  }
  return data as T;
}

export function useLiveData<T>(url: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<ApiError>();
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function load() {
      if (document.visibilityState !== "hidden") {
        try {
          const next = await requestJson<T>(url, { signal: controller.signal });
          if (controller.signal.aborted) return;
          setData(next);
          setError(undefined);
        } catch (cause) {
          if (controller.signal.aborted) return;
          const failure = cause instanceof ApiError ? cause : new ApiError(0, "Connection lost. Retrying…");
          setError(failure);
          if (failure.status === 401 || failure.status === 403) {
            setData(undefined);
            return;
          }
        }
      }
      timer = setTimeout(load, 5000);
    }

    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [url, revision]);

  return {
    data,
    error,
    refresh: () => setRevision((value) => value + 1),
    clear: () => {
      setData(undefined);
      setError(undefined);
      setRevision((value) => value + 1);
    },
  };
}
