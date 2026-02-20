"use client";

import React, { useState, useCallback, useRef, useEffect, type DragEvent } from "react";
import {
  ReactFlow,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  BackgroundVariant,
  type Connection,
  type Node,
  type Edge,
  MarkerType,
  useReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useRouter } from "next/navigation";

import type {
  WcsNodeData,
  WcsEdgeData,
  NodeType,
  ValidationError,
  SorterConfig,
  SorterDetail,
} from "@/lib/wcs-types";
import {
  createWcsNode,
  createWcsEdge,
  defaultSorterConfig,
  validateTopology,
  exportTopologyJson,
  syncCounters,
} from "@/lib/wcs-store";
import { api } from "@/lib/api-client";

import { WcsNode } from "./wcs-node";
import { WcsEdge } from "./wcs-edge";
import { LeftPalette } from "./left-palette";
import { TopToolbar } from "./top-toolbar";
import { BottomBar } from "./bottom-bar";
import { PropertiesPanel } from "./properties-panel";
import { GlobalSettingsModal } from "./global-settings-modal";

const nodeTypes = { wcsNode: WcsNode };
const edgeTypes = { wcsEdge: WcsEdge };

const defaultEdgeOptions = {
  type: "wcsEdge",
  animated: true,
  markerEnd: {
    type: MarkerType.ArrowClosed,
    width: 20,
    height: 20,
    color: "#6b7280",
  },
};

// ─── Helper: convert stored topology back to ReactFlow nodes/edges ────────────

function topologyToFlow(data: SorterDetail) {
  const nodes: Node<WcsNodeData>[] = data.nodes.map((n) => ({
    id: n.id,
    type: "wcsNode",
    position: n.position,
    data: {
      label: n.name,
      nodeType: n.type,
      capacity: n.capacity,
      sensors: n.sensors,
      metadata: n.metadata,
    },
  }));

  const edges: Edge<WcsEdgeData>[] = data.edges.map((e) => ({
    id: e.id,
    source: e.from,
    target: e.to,
    type: "wcsEdge",
    animated: true,
    data: {
      distance_m: e.distance_m,
      travel_time_s: e.travel_time_s,
      max_throughput_tu_per_min: e.max_throughput_tu_per_min,
      max_weight_kg: e.max_weight_kg,
      throughput_mode: e.metadata.throughput_mode,
      safety_factor: e.metadata.safety_factor,
    },
  }));

  const config: SorterConfig = {
    sorter_id: data.sorter_id,
    sorter_name: data.sorter_name,
    global_constraints: data.global_constraints,
  };

  return { nodes, edges, config };
}

// ─── Inner component (needs ReactFlow context) ────────────────────────────────

interface GraphEditorInnerProps {
  initialData: SorterDetail | null;
  isNew: boolean;
}

function GraphEditorInner({ initialData, isNew }: GraphEditorInnerProps) {
  const router = useRouter();

  const initFlow = initialData ? topologyToFlow(initialData) : null;

  const [nodes, setNodes, onNodesChange] = useNodesState<WcsNodeData>(
    initFlow?.nodes ?? []
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<WcsEdgeData>(
    initFlow?.edges ?? []
  );

  const [activeTool, setActiveTool] = useState("select");
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sorterConfig, setSorterConfig] = useState<SorterConfig>(
    initFlow?.config ?? defaultSorterConfig()
  );

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();

  // Sync auto-increment counters when loading existing data
  useEffect(() => {
    if (initFlow) {
      syncCounters(initFlow.nodes);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) ?? null;

  // ─── Keyboard shortcuts ─────────────────────────────────────────────────────

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key.toLowerCase()) {
        case "v": setActiveTool("select"); break;
        case "c": setActiveTool("connect"); break;
        case "delete":
        case "backspace":
          if (selectedNodeId) handleDeleteNode(selectedNodeId);
          else if (selectedEdgeId) handleDeleteEdge(selectedEdgeId);
          break;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedNodeId, selectedEdgeId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Graph interactions ─────────────────────────────────────────────────────

  const onConnect = useCallback(
    (connection: Connection) => {
      const exists = edges.some(
        (e) => e.source === connection.source && e.target === connection.target
      );
      if (exists) return;
      const newEdge = createWcsEdge(connection.source!, connection.target!);
      setEdges((eds) =>
        addEdge({ ...newEdge, sourceHandle: connection.sourceHandle, targetHandle: connection.targetHandle }, eds)
      );
    },
    [edges, setEdges]
  );

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("application/wcs-node-type") as NodeType;
      if (!type) return;
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      if (snapToGrid) {
        position.x = Math.round(position.x / 20) * 20;
        position.y = Math.round(position.y / 20) * 20;
      }
      const newNode = createWcsNode(type, position);
      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes, snapToGrid]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
  }, []);

  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => {
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  // ─── Node / Edge updates ────────────────────────────────────────────────────

  const handleUpdateNode = useCallback(
    (id: string, data: Partial<WcsNodeData>) => {
      setNodes((nds) =>
        nds.map((n) => n.id === id ? { ...n, data: { ...n.data, ...data } as WcsNodeData } : n)
      );
    },
    [setNodes]
  );

  const handleUpdateEdge = useCallback(
    (id: string, data: Partial<WcsEdgeData>) => {
      setEdges((eds) =>
        eds.map((e) => e.id === id ? { ...e, data: { ...e.data, ...data } as WcsEdgeData } : e)
      );
    },
    [setEdges]
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      setSelectedNodeId(null);
    },
    [setNodes, setEdges]
  );

  const handleDeleteEdge = useCallback(
    (id: string) => {
      setEdges((eds) => eds.filter((e) => e.id !== id));
      setSelectedEdgeId(null);
    },
    [setEdges]
  );

  // ─── Validate ───────────────────────────────────────────────────────────────

  const handleValidate = useCallback(() => {
    const errors = validateTopology(
      nodes as Node<WcsNodeData>[],
      edges as Edge<WcsEdgeData>[],
      sorterConfig
    );
    setValidationErrors(errors);
  }, [nodes, edges, sorterConfig]);

  // ─── Save to backend ─────────────────────────────────────────────────────────

  const handleSave = useCallback(async () => {
    const errors = validateTopology(
      nodes as Node<WcsNodeData>[],
      edges as Edge<WcsEdgeData>[],
      sorterConfig
    );
    setValidationErrors(errors);
    if (errors.filter((e) => e.severity === "error").length > 0) return;

    const payload = exportTopologyJson(
      nodes as Node<WcsNodeData>[],
      edges as Edge<WcsEdgeData>[],
      sorterConfig
    );

    try {
      setSaving(true);
      if (isNew) {
        const created = await api.sorters.create(payload as any);
        // Redirect to editor for the newly created sorter
        router.replace(`/editor/${encodeURIComponent(created.sorter_id)}`);
      } else {
        await api.sorters.updateTopology(sorterConfig.sorter_id, payload as any);
      }
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }, [nodes, edges, sorterConfig, isNew, router]);

  // ─── Export JSON ────────────────────────────────────────────────────────────

  const handleExportJson = useCallback(() => {
    const payload = exportTopologyJson(
      nodes as Node<WcsNodeData>[],
      edges as Edge<WcsEdgeData>[],
      sorterConfig
    );
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wcs-topology-${sorterConfig.sorter_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges, sorterConfig]);

  // ─── Auto-layout (BFS) ──────────────────────────────────────────────────────

  const handleAutoLayout = useCallback(() => {
    const spacing = 220;
    const updatedNodes = [...nodes];
    const incomingMap = new Set(edges.map((e) => e.target));
    const roots = nodes.filter((n) => !incomingMap.has(n.id));
    const startNodes = roots.length > 0 ? roots : nodes.slice(0, 1);

    startNodes.forEach((s, i) => {
      const idx = updatedNodes.findIndex((n) => n.id === s.id);
      if (idx >= 0) updatedNodes[idx] = { ...updatedNodes[idx], position: { x: 100, y: 100 + i * 150 } };
    });

    const visited = new Set<string>(startNodes.map((s) => s.id));
    const queue = [...startNodes.map((s) => s.id)];
    let col = 1;

    while (queue.length > 0) {
      const nextQueue: string[] = [];
      const levelNodes: string[] = [];
      for (const nodeId of queue) {
        for (const edge of edges.filter((e) => e.source === nodeId)) {
          if (!visited.has(edge.target)) {
            visited.add(edge.target);
            nextQueue.push(edge.target);
            levelNodes.push(edge.target);
          }
        }
      }
      levelNodes.forEach((nId, i) => {
        const idx = updatedNodes.findIndex((n) => n.id === nId);
        if (idx >= 0) updatedNodes[idx] = { ...updatedNodes[idx], position: { x: 100 + col * spacing, y: 100 + i * 150 } };
      });
      col++;
      queue.length = 0;
      queue.push(...nextQueue);
    }

    const unvisited = updatedNodes.filter((n) => !visited.has(n.id));
    unvisited.forEach((n, i) => {
      const idx = updatedNodes.findIndex((nn) => nn.id === n.id);
      if (idx >= 0) updatedNodes[idx] = { ...updatedNodes[idx], position: { x: 100 + col * spacing, y: 100 + i * 150 } };
    });

    setNodes(updatedNodes);
    setTimeout(() => fitView({ padding: 0.2 }), 100);
  }, [nodes, edges, setNodes, fitView]);

  // ─── Click error → focus ────────────────────────────────────────────────────

  const handleClickError = useCallback(
    (error: ValidationError) => {
      if (error.nodeId) {
        setSelectedNodeId(error.nodeId);
        setSelectedEdgeId(null);
        const node = nodes.find((n) => n.id === error.nodeId);
        if (node) fitView({ nodes: [node], padding: 2, duration: 500 });
      } else if (error.edgeId) {
        setSelectedEdgeId(error.edgeId);
        setSelectedNodeId(null);
      }
    },
    [nodes, fitView]
  );

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen w-screen flex-col bg-background">
      <TopToolbar
        onSave={handleSave}
        onValidate={handleValidate}
        onExportJson={handleExportJson}
        onOpenSettings={() => setSettingsOpen(true)}
        nodeCount={nodes.length}
        edgeCount={edges.length}
        sorterName={sorterConfig.sorter_name || sorterConfig.sorter_id}
        saving={saving}
        isNew={isNew}
        onBack={() => router.push("/")}
      />

      <div className="flex flex-1 overflow-hidden">
        <LeftPalette
          activeTool={activeTool}
          onToolChange={setActiveTool}
          snapToGrid={snapToGrid}
          onSnapToggle={() => setSnapToGrid((s) => !s)}
          onAutoLayout={handleAutoLayout}
        />

        <div className="flex-1" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            snapToGrid={snapToGrid}
            snapGrid={[20, 20]}
            fitView
            proOptions={{ hideAttribution: true }}
            className="bg-background"
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#d1d5db" />
            <Controls className="!rounded-lg !border-border !bg-card !shadow-md" showInteractive={false} />
            <svg>
              <defs>
                <marker id="arrowhead" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b7280" />
                </marker>
              </defs>
            </svg>
          </ReactFlow>
        </div>

        <PropertiesPanel
          selectedNode={selectedNode as Node<WcsNodeData> | null}
          selectedEdge={selectedEdge as Edge<WcsEdgeData> | null}
          onUpdateNode={handleUpdateNode}
          onUpdateEdge={handleUpdateEdge}
          onDeleteNode={handleDeleteNode}
          onDeleteEdge={handleDeleteEdge}
        />
      </div>

      <BottomBar
        errors={validationErrors}
        onClickError={handleClickError}
        onDismiss={() => setValidationErrors([])}
      />

      <GlobalSettingsModal
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        config={sorterConfig}
        onSave={setSorterConfig}
        rejectNodes={[]}
      />
    </div>
  );
}

// ─── Public export (wrapped in ReactFlowProvider) ─────────────────────────────

interface GraphEditorProps {
  initialData: SorterDetail | null;
  isNew: boolean;
}

export function GraphEditor({ initialData, isNew }: GraphEditorProps) {
  return (
    <ReactFlowProvider>
      <GraphEditorInner initialData={initialData} isNew={isNew} />
    </ReactFlowProvider>
  );
}
