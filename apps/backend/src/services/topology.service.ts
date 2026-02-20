import { db } from "../db/connection";
import { nanoid } from "nanoid";
import type {
  SorterSummary,
  SorterDetail,
  TopologyPayload,
} from "@meli-wcs/shared-types";

// ─── List ─────────────────────────────────────────────────────────────────────

export function listSorters(): SorterSummary[] {
  const rows = db
    .prepare(
      `SELECT
         id, sorter_id, sorter_name,
         json_array_length(nodes) AS node_count,
         json_array_length(edges) AS edge_count,
         created_at, updated_at
       FROM sorters
       ORDER BY updated_at DESC`
    )
    .all() as any[];
  return rows.map(rowToSummary);
}

// ─── Get one ──────────────────────────────────────────────────────────────────

export function getSorter(sorterId: string): SorterDetail | null {
  const row = db
    .prepare(`SELECT * FROM sorters WHERE sorter_id = ?`)
    .get(sorterId) as any;
  if (!row) return null;
  return rowToDetail(row);
}

export function getSorterById(id: string): SorterDetail | null {
  const row = db
    .prepare(`SELECT * FROM sorters WHERE id = ?`)
    .get(id) as any;
  if (!row) return null;
  return rowToDetail(row);
}

// ─── Create ───────────────────────────────────────────────────────────────────

export function createSorter(payload: TopologyPayload): SorterDetail {
  const id = nanoid(12);
  db.prepare(
    `INSERT INTO sorters (id, sorter_id, sorter_name, constraints, nodes, edges)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    payload.sorter_id,
    payload.sorter_name,
    JSON.stringify(payload.global_constraints),
    JSON.stringify(payload.nodes),
    JSON.stringify(payload.edges)
  );
  return getSorterById(id)!;
}

// ─── Update topology ──────────────────────────────────────────────────────────

export function updateTopology(
  sorterId: string,
  payload: TopologyPayload
): SorterDetail | null {
  const result = db
    .prepare(
      `UPDATE sorters
       SET sorter_name = ?, constraints = ?, nodes = ?, edges = ?
       WHERE sorter_id = ?`
    )
    .run(
      payload.sorter_name,
      JSON.stringify(payload.global_constraints),
      JSON.stringify(payload.nodes),
      JSON.stringify(payload.edges),
      sorterId
    );
  if (result.changes === 0) return null;
  return getSorter(sorterId);
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export function deleteSorter(sorterId: string): boolean {
  const result = db
    .prepare(`DELETE FROM sorters WHERE sorter_id = ?`)
    .run(sorterId);
  return result.changes > 0;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rowToSummary(row: any): SorterSummary {
  return {
    id: row.id,
    sorter_id: row.sorter_id,
    sorter_name: row.sorter_name,
    node_count: Number(row.node_count ?? 0),
    edge_count: Number(row.edge_count ?? 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function rowToDetail(row: any): SorterDetail {
  const nodes =
    typeof row.nodes === "string" ? JSON.parse(row.nodes) : row.nodes;
  const edges =
    typeof row.edges === "string" ? JSON.parse(row.edges) : row.edges;
  const constraints =
    typeof row.constraints === "string"
      ? JSON.parse(row.constraints)
      : row.constraints;

  return {
    id: row.id,
    sorter_id: row.sorter_id,
    sorter_name: row.sorter_name,
    global_constraints: constraints,
    nodes,
    edges,
    node_count: nodes.length,
    edge_count: edges.length,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
