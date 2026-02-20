"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GraphEditor } from "@/components/wcs/graph-editor";
import { api } from "@/lib/api-client";
import type { SorterDetail } from "@/lib/wcs-types";

export default function EditorPage() {
  const params = useParams();
  const sorterId = decodeURIComponent(params.sorterId as string);
  const isNew = sorterId === "new";

  const [initialData, setInitialData] = useState<SorterDetail | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isNew) return;
    api.sorters
      .get(sorterId)
      .then((data) => {
        setInitialData(data);
        setLoading(false);
      })
      .catch((err: any) => {
        setError(err.message ?? "Failed to load sorter.");
        setLoading(false);
      });
  }, [sorterId, isNew]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Loading topology…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => history.back()}>
          Go back
        </Button>
      </div>
    );
  }

  return <GraphEditor initialData={initialData} isNew={isNew} />;
}
