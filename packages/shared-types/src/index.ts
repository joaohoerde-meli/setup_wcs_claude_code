// ─── Node & Edge types ────────────────────────────────────────────────────────

export type NodeType = "position";

export interface Sensor {
  id: string;
  type: "presence" | "fill_level" | "weight" | "barcode_reader" | "photo";
  location: string;
  threshold: number | null;
}

export interface WcsNodeData {
  label: string;
  nodeType: NodeType;
  capacity: {
    max_simultaneous_tu: number;
  };
  sensors: Sensor[];
  metadata: {
    processing_time_ms?: number;
    comments?: string;
  };
}

export interface WcsEdgeData {
  distance_m: number;
  travel_time_s: number;
  max_throughput_tu_per_min: number;
  max_weight_kg?: number;
  throughput_mode: "hard_limit" | "soft_advisory";
  safety_factor?: number;
}

// ─── Sorter config ────────────────────────────────────────────────────────────

export interface GlobalConstraints {
  max_tu_weight_kg: number;
  max_tu_dimensions_cm: {
    length: number;
    width: number;
    height: number;
  };
  tu_unit: "MU" | "Shipment";
  reject_output_node_id: string;
  oversized_policy: "allow" | "deny";
}

export interface SorterConfig {
  sorter_id: string;
  sorter_name: string;
  global_constraints: GlobalConstraints;
}

// ─── Topology (serialised form saved to / returned from the DB) ───────────────

export interface TopologyNode {
  id: string;
  type: NodeType;
  name: string;
  position: { x: number; y: number };
  capacity: { max_simultaneous_tu: number };
  sensors: Sensor[];
  metadata: { processing_time_ms?: number; comments?: string };
}

export interface TopologyEdge {
  id: string;
  from: string;
  to: string;
  distance_m: number;
  travel_time_s: number;
  max_throughput_tu_per_min: number;
  max_weight_kg?: number;
  metadata: {
    safety_factor?: number;
    throughput_mode: "hard_limit" | "soft_advisory";
  };
}

export interface TopologyPayload {
  sorter_id: string;
  sorter_name: string;
  global_constraints: GlobalConstraints;
  nodes: TopologyNode[];
  edges: TopologyEdge[];
}

// ─── Validation ───────────────────────────────────────────────────────────────

export interface ValidationError {
  path: string;
  message: string;
  nodeId?: string;
  edgeId?: string;
  severity: "error" | "warning";
}

// ─── API response shapes ──────────────────────────────────────────────────────

export interface SorterSummary {
  id: string;
  sorter_id: string;
  sorter_name: string;
  node_count: number;
  edge_count: number;
  created_at: string;
  updated_at: string;
}

export interface SorterDetail extends SorterSummary {
  global_constraints: GlobalConstraints;
  nodes: TopologyNode[];
  edges: TopologyEdge[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const NODE_TYPE_CONFIG: Record<
  NodeType,
  { label: string; color: string; icon: string }
> = {
  position: { label: "Position", color: "#3483fa", icon: "MapPin" },
};
