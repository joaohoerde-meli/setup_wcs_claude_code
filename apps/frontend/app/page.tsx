"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Settings2,
  Plus,
  GitFork,
  Trash2,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import type { SorterSummary } from "@/lib/wcs-types";

export default function Home() {
  const router = useRouter();
  const [sorters, setSorters] = useState<SorterSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const data = await api.sorters.list();
      setSorters(data);
    } catch (err: any) {
      setError(err.message ?? "Failed to load sorters.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(sorterId: string) {
    if (!confirm(`Delete sorter "${sorterId}"? This cannot be undone.`)) return;
    try {
      setDeleting(sorterId);
      await api.sorters.delete(sorterId);
      setSorters((prev) => prev.filter((s) => s.sorter_id !== sorterId));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Settings2 className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-base font-bold text-foreground">
            WCS Topology Setup
          </span>
        </div>
        <Button
          size="sm"
          className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold"
          onClick={() => router.push("/editor/new")}
        >
          <Plus className="h-3.5 w-3.5" />
          New Sorter
        </Button>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Sorters</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a sorter to edit its topology, or create a new one.
          </p>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Loading sorters…</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-7 text-xs"
              onClick={load}
            >
              Retry
            </Button>
          </div>
        )}

        {!loading && !error && sorters.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <GitFork className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">No sorters yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create your first sorter to start building a topology.
            </p>
            <Button
              size="sm"
              className="mt-4 h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold"
              onClick={() => router.push("/editor/new")}
            >
              <Plus className="h-3.5 w-3.5" />
              New Sorter
            </Button>
          </div>
        )}

        {!loading && sorters.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sorters.map((s) => (
              <div
                key={s.id}
                className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                {/* Title */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <code className="font-mono text-xs font-semibold text-accent">
                      {s.sorter_id}
                    </code>
                    {s.sorter_name && (
                      <p className="mt-0.5 text-sm font-medium text-foreground">
                        {s.sorter_name}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                    disabled={deleting === s.sorter_id}
                    onClick={() => handleDelete(s.sorter_id)}
                  >
                    {deleting === s.sorter_id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>

                {/* Stats */}
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span>
                    <span className="font-mono font-semibold text-foreground">
                      {s.node_count}
                    </span>{" "}
                    nodes
                  </span>
                  <span>
                    <span className="font-mono font-semibold text-foreground">
                      {s.edge_count}
                    </span>{" "}
                    edges
                  </span>
                </div>

                {/* Updated */}
                <p className="text-[10px] text-muted-foreground">
                  Updated{" "}
                  {new Date(s.updated_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>

                {/* Open button */}
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-auto h-8 gap-1 text-xs bg-transparent"
                  onClick={() =>
                    router.push(`/editor/${encodeURIComponent(s.sorter_id)}`)
                  }
                >
                  Open Editor
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
