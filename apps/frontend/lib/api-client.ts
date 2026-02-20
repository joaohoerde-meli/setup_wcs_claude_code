import type {
  SorterSummary,
  SorterDetail,
  TopologyPayload,
} from "@/lib/wcs-types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error ?? `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ─── Sorters CRUD ─────────────────────────────────────────────────────────────

export const api = {
  sorters: {
    list(): Promise<SorterSummary[]> {
      return request("/api/sorters");
    },

    get(sorterId: string): Promise<SorterDetail> {
      return request(`/api/sorters/${encodeURIComponent(sorterId)}`);
    },

    create(payload: TopologyPayload): Promise<SorterDetail> {
      return request("/api/sorters", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },

    updateTopology(sorterId: string, payload: TopologyPayload): Promise<SorterDetail> {
      return request(`/api/sorters/${encodeURIComponent(sorterId)}/topology`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    },

    delete(sorterId: string): Promise<void> {
      return request(`/api/sorters/${encodeURIComponent(sorterId)}`, {
        method: "DELETE",
      });
    },
  },
};
