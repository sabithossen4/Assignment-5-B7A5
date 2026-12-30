"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useContext, createContext } from "react";
import type { User } from "./types";
export const Notice = createContext((message: string) => {});
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  method = "GET",
  payload?: unknown,
): Promise<T> {
  let r: Response;
  try {
    r = await fetch("/api/" + path, {
      method,
      headers: { "Content-Type": "application/json", "X-Fixit": "1" },
      body: payload === undefined ? undefined : JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Check your internet connection and try again.", 0);
  }
  const j = await r
    .json()
    .catch(() => ({ message: "Unexpected response. Try again." }));
  if (!r.ok || !j.success) {
    const detail = Array.isArray(j.errorDetails) ? j.errorDetails[0] : null;
    throw new ApiError(
      detail
        ? [
            Array.isArray(detail.path) ? detail.path.join(" ") : detail.path,
            detail.message,
          ]
            .filter(Boolean)
            .join(": ")
        : j.message || "Request failed",
      r.status,
    );
  }
  return j.data;
}
export function useData<T>(path: string, enabled = true, interval = false) {
  return useQuery({
    queryKey: [path],
    queryFn: () => api<T>(path),
    enabled,
    refetchInterval: interval ? 20000 : false,
    retry: false,
  });
}
export const useUser = () => useData<User | null>("auth/me", true, true);
export function useAction() {
  const client = useQueryClient(),
    toast = useContext(Notice),
    router = useRouter();
  const mutation = useMutation({
    mutationFn: ({
      path,
      method,
      body,
    }: {
      path: string;
      method: string;
      body?: unknown;
    }) => api(path, method, body),
  });
  async function run(
    path: string,
    method: string,
    body: unknown,
    message: string,
    done?: (data: unknown) => void,
  ) {
    if (mutation.isPending) return;
    try {
      const result = await mutation.mutateAsync({ path, method, body });
      toast(message);
      void client.invalidateQueries();
      done?.(result);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401)
        router.replace("/auth/login");
      toast(e instanceof Error ? e.message : "Please try again");
    }
  }
  return { run, busy: mutation.isPending, error: mutation.error };
}
