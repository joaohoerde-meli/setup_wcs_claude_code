"use client";

import {
  Save,
  CheckCircle2,
  FileJson,
  Settings2,
  ChevronRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopToolbarProps {
  onSave: () => void;
  onValidate: () => void;
  onExportJson: () => void;
  onOpenSettings: () => void;
  onBack: () => void;
  nodeCount: number;
  edgeCount: number;
  sorterName: string;
  saving: boolean;
  isNew: boolean;
}

export function TopToolbar({
  onSave,
  onValidate,
  onExportJson,
  onOpenSettings,
  onBack,
  nodeCount,
  edgeCount,
  sorterName,
  saving,
  isNew,
}: TopToolbarProps) {
  return (
    <header className="flex h-12 items-center justify-between border-b border-border bg-card px-4">
      {/* Left */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground"
          onClick={onBack}
          title="Back to sorters list"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
          <Settings2 className="h-4 w-4 text-primary-foreground" />
        </div>

        <nav className="flex items-center gap-1 text-sm">
          <span className="text-muted-foreground">WCS Topology Setup</span>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold text-foreground">
            {isNew ? "New Sorter" : sorterName}
          </span>
        </nav>

        <div className="ml-4 flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            <span className="font-mono font-medium text-foreground">{nodeCount}</span> nodes
          </span>
          <span>
            <span className="font-mono font-medium text-foreground">{edgeCount}</span> edges
          </span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs bg-transparent"
          onClick={onOpenSettings}
        >
          <Settings2 className="h-3.5 w-3.5" />
          Sorter Settings
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs bg-transparent"
          onClick={onValidate}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Validate
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs bg-transparent"
          onClick={onExportJson}
        >
          <FileJson className="h-3.5 w-3.5" />
          Export JSON
        </Button>
        <Button
          size="sm"
          disabled={saving}
          className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold"
          onClick={onSave}
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          {saving ? "Saving…" : "Save Topology"}
        </Button>
      </div>
    </header>
  );
}
