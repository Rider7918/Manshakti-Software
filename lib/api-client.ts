import type { ApiResponse } from "@/types"

export class ApiClientError extends Error {}

export async function apiFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  })

  const result = (await response.json().catch(() => null)) as ApiResponse<T> | null

  if (!response.ok || !result?.success) {
    throw new ApiClientError(result?.error ?? "Something went wrong")
  }

  return result.data as T
}
