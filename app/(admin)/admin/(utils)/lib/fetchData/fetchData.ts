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

// Deletes rows one by one through the resource's single-id DELETE route,
// so each route keeps its own ownership checks and cleanup logic.
export const bulkDelete = async (
  apiPath: string,
  ids: number[],
  concurrency = 5,
): Promise<{ deleted: number[]; failed: number[] }> => {
  const deleted: number[] = [];
  const failed: number[] = [];

  for (let i = 0; i < ids.length; i += concurrency) {
    const chunk = ids.slice(i, i + concurrency);
    const results = await Promise.allSettled(
      chunk.map((id) =>
        fetchData({ apiPath, method: "DELETE", payload: { id } }),
      ),
    );
    results.forEach((result, idx) =>
      (result.status === "fulfilled" ? deleted : failed).push(chunk[idx]),
    );
  }

  return { deleted, failed };
};
