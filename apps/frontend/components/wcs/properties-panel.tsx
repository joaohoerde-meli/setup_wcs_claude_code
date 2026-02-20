"use client";

import React, { useState } from "react";
import type { Node, Edge } from "@xyflow/react";
import type { WcsNodeData, WcsEdgeData, Sensor } from "@/lib/wcs-types";
import { NODE_TYPE_CONFIG } from "@/lib/wcs-types";
import { createDefaultSensor } from "@/lib/wcs-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus, Radio, X, Calculator } from "lucide-react";

interface PropertiesPanelProps {
  selectedNode: Node<WcsNodeData> | null;
  selectedEdge: Edge<WcsEdgeData> | null;
  onUpdateNode: (id: string, data: Partial<WcsNodeData>) => void;
  onUpdateEdge: (id: string, data: Partial<WcsEdgeData>) => void;
  onDeleteNode: (id: string) => void;
  onDeleteEdge: (id: string) => void;
}

function NodeProperties({
  node,
  onUpdate,
  onDelete,
}: {
  node: Node<WcsNodeData>;
  onUpdate: (data: Partial<WcsNodeData>) => void;
  onDelete: () => void;
}) {
  const config = NODE_TYPE_CONFIG[node.data.nodeType];

  const addSensor = () => onUpdate({ sensors: [...node.data.sensors, createDefaultSensor()] });

  const updateSensor = (index: number, updates: Partial<Sensor>) => {
    const newSensors = [...node.data.sensors];
    newSensors[index] = { ...newSensors[index], ...updates };
    onUpdate({ sensors: newSensors });
  };

  const removeSensor = (index: number) =>
    onUpdate({ sensors: node.data.sensors.filter((_, i) => i !== index) });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: config.color }} />
          <h3 className="text-sm font-semibold text-foreground">Node Properties</h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:bg-destructive/10"
          onClick={onDelete}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="sr-only">Delete node</span>
        </Button>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">ID</Label>
        <code className="rounded bg-muted px-2 py-1.5 font-mono text-xs text-foreground">{node.id}</code>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Type</Label>
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
          Position
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Name</Label>
        <Input
          className="h-8 text-xs"
          value={node.data.label}
          onChange={(e) => onUpdate({ label: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Max simultaneous TU</Label>
        <Input
          className="h-8 text-xs"
          type="number"
          min={1}
          value={node.data.capacity.max_simultaneous_tu}
          onChange={(e) =>
            onUpdate({ capacity: { ...node.data.capacity, max_simultaneous_tu: parseInt(e.target.value) || 1 } })
          }
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Processing time (ms)</Label>
        <Input
          className="h-8 text-xs"
          type="number"
          min={0}
          value={node.data.metadata.processing_time_ms ?? ""}
          placeholder="Optional"
          onChange={(e) =>
            onUpdate({
              metadata: { ...node.data.metadata, processing_time_ms: e.target.value ? parseInt(e.target.value) : undefined },
            })
          }
        />
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Radio className="h-3 w-3" />
            Sensors ({node.data.sensors.length})
          </Label>
          <Button variant="outline" size="sm" className="h-6 gap-1 px-2 text-[10px] bg-transparent" onClick={addSensor}>
            <Plus className="h-3 w-3" />
            Add
          </Button>
        </div>

        {node.data.sensors.map((sensor, i) => (
          <div key={sensor.id} className="flex flex-col gap-2 rounded-lg border border-border bg-muted/50 p-2">
            <div className="flex items-center justify-between">
              <code className="font-mono text-[10px] text-muted-foreground">{sensor.id}</code>
              <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => removeSensor(i)}>
                <X className="h-3 w-3" />
                <span className="sr-only">Remove sensor</span>
              </Button>
            </div>
            <Select value={sensor.type} onValueChange={(val) => updateSensor(i, { type: val as Sensor["type"] })}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="presence">Presence</SelectItem>
                <SelectItem value="fill_level">Fill Level</SelectItem>
                <SelectItem value="weight">Weight</SelectItem>
                <SelectItem value="barcode_reader">Barcode Reader</SelectItem>
                <SelectItem value="photo">Photo</SelectItem>
              </SelectContent>
            </Select>
            <Input
              className="h-7 text-xs"
              placeholder="Location description"
              value={sensor.location}
              onChange={(e) => updateSensor(i, { location: e.target.value })}
            />
            {(sensor.type === "fill_level" || sensor.type === "weight") && (
              <Input
                className="h-7 text-xs"
                type="number"
                placeholder="Threshold"
                value={sensor.threshold ?? ""}
                onChange={(e) => updateSensor(i, { threshold: e.target.value ? parseFloat(e.target.value) : null })}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function EdgeProperties({
  edge,
  onUpdate,
  onDelete,
}: {
  edge: Edge<WcsEdgeData>;
  onUpdate: (data: Partial<WcsEdgeData>) => void;
  onDelete: () => void;
}) {
  const edgeData = edge.data!;
  const DEFAULT_SPEED = 0.75;

  const estimateTravelTime = () => {
    if (edgeData.distance_m > 0) {
      onUpdate({ travel_time_s: parseFloat((edgeData.distance_m / DEFAULT_SPEED).toFixed(1)) });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Edge Properties</h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:bg-destructive/10"
          onClick={onDelete}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="sr-only">Delete edge</span>
        </Button>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Edge ID</Label>
        <code className="rounded bg-muted px-2 py-1.5 font-mono text-xs text-foreground">{edge.id}</code>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Direction</Label>
        <div className="flex items-center gap-1.5 font-mono text-xs text-foreground">
          <span className="rounded bg-accent/10 px-1.5 py-0.5 text-accent">{edge.source}</span>
          <span className="text-muted-foreground">{"->"}</span>
          <span className="rounded bg-accent/10 px-1.5 py-0.5 text-accent">{edge.target}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Distance (m)</Label>
        <Input
          className="h-8 text-xs"
          type="number"
          min={0}
          step={0.1}
          value={edgeData.distance_m}
          onChange={(e) => onUpdate({ distance_m: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Travel time (s)</Label>
        <div className="flex gap-1.5">
          <Input
            className="h-8 flex-1 text-xs"
            type="number"
            min={0}
            step={0.1}
            value={edgeData.travel_time_s}
            onChange={(e) => onUpdate({ travel_time_s: parseFloat(e.target.value) || 0 })}
          />
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 shrink-0 bg-transparent"
            onClick={estimateTravelTime}
            title="Estimate from distance (0.75 m/s)"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span className="sr-only">Estimate travel time</span>
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground">Click calculator to estimate at 0.75 m/s</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Max throughput (TU/min)</Label>
        <Input
          className="h-8 text-xs"
          type="number"
          min={1}
          value={edgeData.max_throughput_tu_per_min}
          onChange={(e) => onUpdate({ max_throughput_tu_per_min: parseInt(e.target.value) || 1 })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Throughput mode</Label>
        <Select
          value={edgeData.throughput_mode}
          onValueChange={(val) => onUpdate({ throughput_mode: val as "hard_limit" | "soft_advisory" })}
        >
          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="hard_limit">Hard Limit</SelectItem>
            <SelectItem value="soft_advisory">Soft Advisory</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Max weight (kg) - optional</Label>
        <Input
          className="h-8 text-xs"
          type="number"
          min={0}
          placeholder="No restriction"
          value={edgeData.max_weight_kg ?? ""}
          onChange={(e) => onUpdate({ max_weight_kg: e.target.value ? parseFloat(e.target.value) : undefined })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">Safety factor</Label>
        <Input
          className="h-8 text-xs"
          type="number"
          min={1}
          step={0.1}
          placeholder="1.0"
          value={edgeData.safety_factor ?? ""}
          onChange={(e) => onUpdate({ safety_factor: e.target.value ? parseFloat(e.target.value) : undefined })}
        />
      </div>
    </div>
  );
}

export function PropertiesPanel({
  selectedNode,
  selectedEdge,
  onUpdateNode,
  onUpdateEdge,
  onDeleteNode,
  onDeleteEdge,
}: PropertiesPanelProps) {
  return (
    <aside className="flex h-full w-72 flex-col border-l border-border bg-card">
      <div className="flex-1 overflow-y-auto p-4">
        {selectedNode ? (
          <NodeProperties
            node={selectedNode}
            onUpdate={(data) => onUpdateNode(selectedNode.id, data)}
            onDelete={() => onDeleteNode(selectedNode.id)}
          />
        ) : selectedEdge ? (
          <EdgeProperties
            edge={selectedEdge}
            onUpdate={(data) => onUpdateEdge(selectedEdge.id, data)}
            onDelete={() => onDeleteEdge(selectedEdge.id)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <div className="rounded-full bg-muted p-3">
              <Settings2Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Select a node or edge to edit its properties
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

function Settings2Icon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 7h-9" />
      <path d="M14 17H5" />
      <circle cx="17" cy="17" r="3" />
      <circle cx="7" cy="7" r="3" />
    </svg>
  );
}
