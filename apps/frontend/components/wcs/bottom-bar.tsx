"use client";

import { AlertCircle, AlertTriangle, CheckCircle2, X } from "lucide-react";
import type { ValidationError } from "@/lib/wcs-types";
import { Button } from "@/components/ui/button";

interface BottomBarProps {
  errors: ValidationError[];
  onClickError: (error: ValidationError) => void;
  onDismiss: () => void;
}

export function BottomBar({ errors, onClickError, onDismiss }: BottomBarProps) {
  const errorCount = errors.filter((e) => e.severity === "error").length;
  const warningCount = errors.filter((e) => e.severity === "warning").length;

  if (errors.length === 0) {
    return (
      <div className="flex h-8 items-center border-t border-border bg-card px-4">
        <CheckCircle2 className="mr-2 h-3.5 w-3.5 text-success" />
        <span className="text-xs text-muted-foreground">No validation issues</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col border-t border-border bg-card">
      <div className="flex h-8 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          {errorCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5" />
              {errorCount} error{errorCount > 1 ? "s" : ""}
            </span>
          )}
          {warningCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-warning">
              <AlertTriangle className="h-3.5 w-3.5" />
              {warningCount} warning{warningCount > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onDismiss}>
          <X className="h-3 w-3" />
          <span className="sr-only">Dismiss validation</span>
        </Button>
      </div>
      <div className="max-h-28 overflow-y-auto border-t border-border px-4 py-1">
        {errors.map((err, i) => (
          <button
            key={`${err.path}-${i}`}
            className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-xs transition-colors hover:bg-muted"
            onClick={() => onClickError(err)}
            type="button"
          >
            {err.severity === "error" ? (
              <AlertCircle className="h-3 w-3 shrink-0 text-destructive" />
            ) : (
              <AlertTriangle className="h-3 w-3 shrink-0 text-warning" />
            )}
            <span className="text-foreground">{err.message}</span>
            {(err.nodeId || err.edgeId) && (
              <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                {err.nodeId || err.edgeId}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
