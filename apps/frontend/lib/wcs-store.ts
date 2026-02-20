import { nanoid } from "nanoid";
import type {
  NodeType,
  WcsNodeData,
  WcsEdgeData,
  SorterConfig,
  ValidationError,
  Sensor,
} from "./wcs-types";
import { NODE_TYPE_CONFIG } from "./wcs-types";
import type { Node, Edge } from "@xyflow/react";

// ─── Sequence counters ────────────────────────────────────────────────────────

const counters: Record<NodeType, number> = {
  position: 0,
};

export function resetCounters() {
  for (const key of Object.keys(counters) as NodeType[]) {
    counters[key] = 0;
  }
}

export function syncCounters(nodes: Node<WcsNodeData>[]) {
  resetCounters();
  for (const node of nodes) {
    const match = node.id.match(/^POS-(\d+)$/);
    if (match) {
      const num = parseInt(match[1]);
      if (num > counters.position) counters.position = num;
    }
  }
}

export function createNodeId(type: NodeType): string {
  counters[type]++;
  return `POS-${String(counters[type]).padStart(3, "0")}`;
}

// ─── Factories ────────────────────────────────────────────────────────────────

export function createWcsNode(
  type: NodeType,
  position: { x: number; y: number }
): Node<WcsNodeData> {
  const id = createNodeId(type);
  return {
    id,
    type: "wcsNode",
    position,
    data: {
      label: `${NODE_TYPE_CONFIG[type].label} ${id.split("-")[1]}`,
      nodeType: type,
      capacity: { max_simultaneous_tu: 1 },
      sensors: [],
      metadata: {},
    },
  };
}

export function createWcsEdge(
  sourceId: string,
  targetId: string
): Edge<WcsEdgeData> {
  return {
    id: `E-${nanoid(6)}`,
    source: sourceId,
    target: targetId,
    type: "wcsEdge",
    animated: true,
    data: {
      distance_m: 0,
      travel_time_s: 0,
      max_throughput_tu_per_min: 60,
      throughput_mode: "hard_limit" as const,
    },
  };
}

export function createDefaultSensor(): Sensor {
  return {
    id: `SENS-${nanoid(4).toUpperCase()}`,
    type: "presence",
    location: "",
    threshold: null,
  };
}

export function defaultSorterConfig(): SorterConfig {
  return {
    sorter_id: "SORTER-01",
    sorter_name: "",
    global_constraints: {
      max_tu_weight_kg: 25,
      max_tu_dimensions_cm: { length: 100, width: 80, height: 60 },
      tu_unit: "MU",
      reject_output_node_id: "",
      oversized_policy: "deny",
    },
  };
}

// ─── Validation ───────────────────────────────────────────────────────────────

export function validateTopology(
  nodes: Node<WcsNodeData>[],
  edges: Edge<WcsEdgeData>[],
  config: SorterConfig
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (nodes.length === 0) {
    errors.push({ path: "graph", message: "Graph must contain at least one node.", severity: "error" });
    return errors;
  }

  const gc = config.global_constraints;
  if (gc.max_tu_weight_kg <= 0 || gc.max_tu_weight_kg > 200) {
    errors.push({ path: "global_constraints.max_tu_weight_kg", message: "Max TU weight must be between 0 and 200 kg.", severity: "error" });
  }
  if (gc.max_tu_dimensions_cm.length <= 0 || gc.max_tu_dimensions_cm.width <= 0 || gc.max_tu_dimensions_cm.height <= 0) {
    errors.push({ path: "global_constraints.max_tu_dimensions_cm", message: "All TU dimensions must be positive.", severity: "error" });
  }

  const nodeIds = new Set<string>();
  for (const node of nodes) {
    if (nodeIds.has(node.id)) {
      errors.push({ path: `nodes.${node.id}`, message: `Duplicate node ID: ${node.id}`, nodeId: node.id, severity: "error" });
    }
    nodeIds.add(node.id);
  }

  for (const edge of edges) {
    if (edge.data) {
      if (edge.data.distance_m < 0) {
        errors.push({ path: `edges.${edge.id}.distance_m`, message: `Edge ${edge.id}: distance must be >= 0.`, edgeId: edge.id, severity: "error" });
      }
      if (edge.data.max_throughput_tu_per_min <= 0) {
        errors.push({ path: `edges.${edge.id}.max_throughput`, message: `Edge ${edge.id}: throughput must be > 0.`, edgeId: edge.id, severity: "error" });
      }
    }
  }

  for (const node of nodes) {
    const hasEdge = edges.some((e) => e.source === node.id || e.target === node.id);
    if (!hasEdge) {
      errors.push({ path: `nodes.${node.id}`, message: `Node ${node.id} is isolated (no connections).`, nodeId: node.id, severity: "warning" });
    }
  }

  for (const node of nodes) {
    for (const sensor of node.data.sensors) {
      if ((sensor.type === "fill_level" || sensor.type === "weight") && (sensor.threshold === null || sensor.threshold === undefined)) {
        errors.push({ path: `nodes.${node.id}.sensors.${sensor.id}`, message: `Sensor ${sensor.id} on node ${node.id} requires a numeric threshold.`, nodeId: node.id, severity: "warning" });
      }
    }
  }

  return errors;
}

// ─── Export (serialise for API) ───────────────────────────────────────────────

export function exportTopologyJson(
  nodes: Node<WcsNodeData>[],
  edges: Edge<WcsEdgeData>[],
  config: SorterConfig
) {
  return {
    sorter_id: config.sorter_id,
    sorter_name: config.sorter_name,
    global_constraints: config.global_constraints,
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.data.nodeType,
      name: n.data.label,
      position: n.position,
      capacity: n.data.capacity,
      sensors: n.data.sensors,
      metadata: n.data.metadata,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      from: e.source,
      to: e.target,
      distance_m: e.data?.distance_m ?? 0,
      travel_time_s: e.data?.travel_time_s ?? 0,
      max_throughput_tu_per_min: e.data?.max_throughput_tu_per_min ?? 60,
      max_weight_kg: e.data?.max_weight_kg,
      metadata: {
        safety_factor: e.data?.safety_factor,
        throughput_mode: e.data?.throughput_mode,
      },
    })),
  };
}
