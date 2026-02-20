"use client";

import { useState, useEffect } from "react";
import type { Node } from "@xyflow/react";
import type { SorterConfig, WcsNodeData } from "@/lib/wcs-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface GlobalSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: SorterConfig;
  onSave: (config: SorterConfig) => void;
  rejectNodes: Node<WcsNodeData>[];
}

export function GlobalSettingsModal({
  open,
  onOpenChange,
  config,
  onSave,
}: GlobalSettingsModalProps) {
  const [draft, setDraft] = useState<SorterConfig>(config);

  useEffect(() => {
    if (open) setDraft(config);
  }, [open, config]);

  const updateConstraint = (key: string, value: string | number | boolean) => {
    setDraft((prev) => ({
      ...prev,
      global_constraints: { ...prev.global_constraints, [key]: value },
    }));
  };

  const updateDimension = (dim: "length" | "width" | "height", value: number) => {
    setDraft((prev) => ({
      ...prev,
      global_constraints: {
        ...prev.global_constraints,
        max_tu_dimensions_cm: { ...prev.global_constraints.max_tu_dimensions_cm, [dim]: value },
      },
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">Sorter Settings</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Configure global sorter parameters and TU constraints.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Sorter ID</Label>
            <Input
              className="h-8 text-xs font-mono"
              value={draft.sorter_id}
              onChange={(e) => setDraft((prev) => ({ ...prev, sorter_id: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Sorter Name</Label>
            <Input
              className="h-8 text-xs"
              value={draft.sorter_name}
              onChange={(e) => setDraft((prev) => ({ ...prev, sorter_name: e.target.value }))}
              placeholder="e.g. MXNL01 Sorter A"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Max TU Weight (kg)</Label>
            <Input
              className="h-8 text-xs"
              type="number"
              min={0.1}
              max={200}
              step={0.1}
              value={draft.global_constraints.max_tu_weight_kg}
              onChange={(e) => updateConstraint("max_tu_weight_kg", parseFloat(e.target.value) || 0)}
            />
            <p className="text-[10px] text-muted-foreground">
              If a TU exceeds this, it will be routed to the Reject node. Suggested: 1–200 kg.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Max TU Dimensions (cm)</Label>
            <div className="grid grid-cols-3 gap-2">
              {(["length", "width", "height"] as const).map((dim) => (
                <div key={dim}>
                  <span className="mb-1 block text-[10px] text-muted-foreground capitalize">{dim}</span>
                  <Input
                    className="h-8 text-xs"
                    type="number"
                    min={1}
                    value={draft.global_constraints.max_tu_dimensions_cm[dim]}
                    onChange={(e) => updateDimension(dim, parseInt(e.target.value) || 0)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Oversized TU Policy</Label>
            <RadioGroup
              value={draft.global_constraints.oversized_policy}
              onValueChange={(val) => updateConstraint("oversized_policy", val)}
              className="flex gap-4"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="deny" id="deny" />
                <Label htmlFor="deny" className="text-xs text-foreground cursor-pointer">Deny oversized</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="allow" id="allow" />
                <Label htmlFor="allow" className="text-xs text-foreground cursor-pointer">Allow oversized</Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
            Cancel
          </Button>
          <Button
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold"
            onClick={() => { onSave(draft); onOpenChange(false); }}
          >
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
