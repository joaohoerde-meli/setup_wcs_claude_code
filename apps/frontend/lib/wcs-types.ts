// Re-export all shared types so local imports keep working as in the prototype.
export type {
  NodeType,
  Sensor,
  WcsNodeData,
  WcsEdgeData,
  GlobalConstraints,
  SorterConfig,
  ValidationError,
  TopologyNode,
  TopologyEdge,
  TopologyPayload,
  SorterSummary,
  SorterDetail,
} from "@meli-wcs/shared-types";

export { NODE_TYPE_CONFIG } from "@meli-wcs/shared-types";
