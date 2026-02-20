"use client";

import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";
import type { WcsEdgeData } from "@/lib/wcs-types";

function WcsEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const edgeData = data as unknown as WcsEdgeData | undefined;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: selected ? "#3483fa" : "#6b7280",
          strokeWidth: selected ? 2.5 : 1.5,
        }}
        markerEnd="url(#arrowhead)"
      />
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan pointer-events-auto absolute"
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)` }}
        >
          {edgeData && (edgeData.distance_m > 0 || edgeData.travel_time_s > 0) ? (
            <div
              className={`rounded-md border bg-card px-2 py-1 text-[10px] font-mono shadow-sm ${
                selected ? "border-accent" : "border-border"
              }`}
            >
              {edgeData.distance_m > 0 && (
                <span className="text-muted-foreground">{edgeData.distance_m}m</span>
              )}
              {edgeData.distance_m > 0 && edgeData.travel_time_s > 0 && (
                <span className="text-border mx-1">|</span>
              )}
              {edgeData.travel_time_s > 0 && (
                <span className="text-muted-foreground">{edgeData.travel_time_s}s</span>
              )}
            </div>
          ) : null}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export const WcsEdge = memo(WcsEdgeComponent);
