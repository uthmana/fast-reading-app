type FetchDataParams = {
  apiPath: string;
  method?: string;
  payload?: any;
  headers?: Record<string, string>;
};

export const fetchData = async ({
  apiPath,
  method = "GET",
  payload,
  headers = { "Content-Type": "application/json" },
}: FetchDataParams) => {
  const options: RequestInit = {
    method,
    headers,
  };

  if (payload) {
    options.body = JSON.stringify(payload);
  }

  const res = await fetch(apiPath, options);

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Request failed: ${res.status} - ${errorText}`);
  }

  // Try to parse JSON safely
  try {
    return await res.json();
  } catch {
    return null;
  }
};

/**
 * The API's `error` text from a `fetchData` failure
 * ("Request failed: 400 - {"error":"..."}" → "..."), or `fallback`.
 */
export function apiErrorMessage(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : "";
  const body = message.split(" - ").slice(1).join(" - ");
  try {
    const parsed = JSON.parse(body);
    if (parsed?.error) return String(parsed.error);
  } catch {}
  return fallback;
}

// Deletes rows one by one through the resource's single-id DELETE route,
// so each route keeps its own ownership checks and cleanup logic.
// `error` is the first failure's message, if any.
export const bulkDelete = async (
  apiPath: string,
  ids: number[],
  concurrency = 5,
): Promise<{ deleted: number[]; failed: number[]; error?: string }> => {
  const deleted: number[] = [];
  const failed: number[] = [];
  let error: string | undefined;

  for (let i = 0; i < ids.length; i += concurrency) {
    const chunk = ids.slice(i, i + concurrency);
    const results = await Promise.allSettled(
      chunk.map((id) =>
        fetchData({ apiPath, method: "DELETE", payload: { id } }),
      ),
    );
    results.forEach((result, idx) => {
      if (result.status === "fulfilled") {
        deleted.push(chunk[idx]);
      } else {
        failed.push(chunk[idx]);
        error ??= apiErrorMessage(result.reason, "");
      }
    });
  }

  return { deleted, failed, error: error || undefined };
};
