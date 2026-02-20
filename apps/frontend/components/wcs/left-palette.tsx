"use client";

import React from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { DragEvent } from "react";
import type { NodeType } from "@/lib/wcs-types";
import { NODE_TYPE_CONFIG } from "@/lib/wcs-types";
import {
  MapPin,
  MousePointer,
  Hand,
  Link,
  Eraser,
  Grid3X3,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const iconMap: Record<NodeType, React.ElementType> = {
  position: MapPin,
};

interface LeftPaletteProps {
  activeTool: string;
  onToolChange: (tool: string) => void;
  snapToGrid: boolean;
  onSnapToggle: () => void;
  onAutoLayout: () => void;
}

export function LeftPalette({
  activeTool,
  onToolChange,
  snapToGrid,
  onSnapToggle,
  onAutoLayout,
}: LeftPaletteProps) {
  const onDragStart = (event: DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData("application/wcs-node-type", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const tools = [
    { id: "select", icon: MousePointer, label: "Select (V)", shortcut: "V" },
    { id: "pan", icon: Hand, label: "Pan", shortcut: "" },
    { id: "connect", icon: Link, label: "Connect (C)", shortcut: "C" },
    { id: "erase", icon: Eraser, label: "Erase", shortcut: "" },
  ];

  return (
    <TooltipProvider>
      <aside className="flex h-full w-56 flex-col border-r border-border bg-card">
        <div className="p-3">
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Tools
          </h3>
          <div className="grid grid-cols-4 gap-1">
            {tools.map((tool) => (
              <Tooltip key={tool.id}>
                <TooltipTrigger asChild>
                  <Button
                    variant={activeTool === tool.id ? "default" : "ghost"}
                    size="icon"
                    className={`h-9 w-9 ${
                      activeTool === tool.id
                        ? "bg-accent text-accent-foreground"
                        : "text-foreground"
                    }`}
                    onClick={() => onToolChange(tool.id)}
                  >
                    <tool.icon className="h-4 w-4" />
                    <span className="sr-only">{tool.label}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">{tool.label}</TooltipContent>
              </Tooltip>
            ))}
          </div>
          <div className="mt-2 flex gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={snapToGrid ? "default" : "ghost"}
                  size="icon"
                  className={`h-9 w-9 ${
                    snapToGrid ? "bg-accent text-accent-foreground" : "text-foreground"
                  }`}
                  onClick={onSnapToggle}
                >
                  <Grid3X3 className="h-4 w-4" />
                  <span className="sr-only">Snap to grid</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Snap to grid</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-foreground"
                  onClick={onAutoLayout}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="sr-only">Auto-layout</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Auto-layout</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <Separator />

        <div className="flex-1 overflow-y-auto p-3">
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Node Types
          </h3>
          <div className="flex flex-col gap-1.5">
            {(Object.keys(NODE_TYPE_CONFIG) as NodeType[]).map((type) => {
              const config = NODE_TYPE_CONFIG[type];
              const Icon = iconMap[type];
              return (
                <div
                  key={type}
                  draggable
                  onDragStart={(e) => onDragStart(e, type)}
                  className="flex cursor-grab items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-foreground transition-all hover:border-accent hover:shadow-sm active:cursor-grabbing"
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-md"
                    style={{ backgroundColor: `${config.color}20` }}
                  >
                    <Icon className="h-3.5 w-3.5" style={{ color: config.color }} />
                  </div>
                  <span className="text-sm font-medium">{config.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-border p-3">
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Drag a Position node onto the canvas to create it.
          </p>
        </div>
      </aside>
    </TooltipProvider>
  );
}
