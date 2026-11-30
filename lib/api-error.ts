// Used by the Client Components: lib/http.ts is server-only, its type is not
import type { ApiError } from "@/lib/http";

// The { error, fields } body of a failed response. A response that is not the
// JSON of the API (a proxy page, an empty body) gets a generic message.
export async function readApiError(res: Response): Promise<ApiError> {
  try {
    const body = await res.json();
    if (typeof body?.error === "string") return body;
  } catch {
    // Not JSON
  }
  return { error: `The server answered ${res.status}` };
}

export const NETWORK_ERROR = "Network error: check your connection and try again.";
