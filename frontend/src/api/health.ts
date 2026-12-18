const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1").replace(/\/+$/, "");

export interface ApiHealth {
  data: {
    status: "ok";
    service: "safeher-api";
  };
}

function isApiHealth(value: unknown): value is ApiHealth {
  if (typeof value !== "object" || value === null || !("data" in value)) {
    return false;
  }

  const data = value.data;
  return (
    typeof data === "object" &&
    data !== null &&
    "status" in data &&
    data.status === "ok" &&
    "service" in data &&
    data.service === "safeher-api"
  );
}

export async function getApiHealth(signal?: AbortSignal): Promise<ApiHealth> {
  const response = await fetch(`${apiBaseUrl}/health`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`API health check failed with HTTP ${response.status}.`);
  }

  const body: unknown = await response.json();
  if (!isApiHealth(body)) {
    throw new Error("The API returned an unexpected health response.");
  }

  return body;
}
