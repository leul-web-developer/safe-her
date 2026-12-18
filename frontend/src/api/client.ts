import { z } from "zod";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1").replace(/\/+$/, "");

const apiErrorSchema = z.object({
  error: z.object({
    code: z.string().optional(),
    message: z.string(),
  }),
});

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function requestHeaders(options: RequestInit): Headers {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

async function throwResponseError(response: Response): Promise<never> {
  const payload: unknown = await response.json().catch(() => undefined);
  const parsed = apiErrorSchema.safeParse(payload);
  throw new ApiError(
    response.status,
    parsed.success ? parsed.data.error.code ?? "API_ERROR" : "API_ERROR",
    parsed.success ? parsed.data.error.message : "The request could not be completed.",
  );
}

export async function apiRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: requestHeaders(options),
    credentials: "include",
  });
  if (!response.ok) return throwResponseError(response);

  const payload: unknown = await response.json();
  return schema.parse(payload);
}

export async function apiRequestVoid(path: string, options: RequestInit = {}): Promise<void> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: requestHeaders(options),
    credentials: "include",
  });
  if (!response.ok) return throwResponseError(response);
  if (response.status !== 204) {
    throw new ApiError(response.status, "UNEXPECTED_RESPONSE", "The server returned an unexpected response.");
  }
}
