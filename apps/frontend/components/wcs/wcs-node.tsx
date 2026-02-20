"use client";

import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { WcsNodeData } from "@/lib/wcs-types";
import { NODE_TYPE_CONFIG } from "@/lib/wcs-types";
import { MapPin, Radio } from "lucide-react";

function WcsNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as WcsNodeData;
  const config = NODE_TYPE_CONFIG[nodeData.nodeType];
  const sensorCount = nodeData.sensors?.length ?? 0;

  return (
    <div className="relative flex flex-col items-center" style={{ minWidth: 140 }}>
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-card !bg-accent"
      />
      <div
        className={`flex items-center gap-2 rounded-lg border-2 bg-card px-3 py-2 shadow-md transition-shadow ${
          selected ? "shadow-lg ring-2 ring-accent" : ""
        }`}
        style={{ borderColor: config.color }}
      >
        <div
          className="flex h-8 w-8 items-center justify-center rounded-md"
          style={{ backgroundColor: `${config.color}20` }}
        >
          <MapPin className="h-4 w-4" style={{ color: config.color }} />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-foreground leading-tight">
            {nodeData.label}
          </span>
          <span className="font-mono text-[10px] leading-tight" style={{ color: config.color }}>
            {config.label}
          </span>
        </div>
        {sensorCount > 0 && (
          <div className="ml-1 flex items-center gap-0.5 rounded-full bg-accent/10 px-1.5 py-0.5">
            <Radio className="h-3 w-3 text-accent" />
            <span className="text-[10px] font-medium text-accent">{sensorCount}</span>
          </div>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-card !bg-accent"
      />
    </div>
  );
}

export const WcsNode = memo(WcsNodeComponent);
