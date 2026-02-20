import { pool } from "../db/connection";
import { nanoid } from "nanoid";
import type {
  SorterSummary,
  SorterDetail,
  TopologyPayload,
} from "@meli-wcs/shared-types";

// ─── List ─────────────────────────────────────────────────────────────────────

export async function listSorters(): Promise<SorterSummary[]> {
  const [rows] = await pool.execute<any[]>(
    `SELECT
       id, sorter_id, sorter_name,
       JSON_LENGTH(nodes) AS node_count,
       JSON_LENGTH(edges) AS edge_count,
       created_at, updated_at
     FROM sorters
     ORDER BY updated_at DESC`
  );
  return rows.map(rowToSummary);
}

// ─── Get one ──────────────────────────────────────────────────────────────────

export async function getSorter(sorterId: string): Promise<SorterDetail | null> {
  const [rows] = await pool.execute<any[]>(
    `SELECT * FROM sorters WHERE sorter_id = ? LIMIT 1`,
    [sorterId]
  );
  if (rows.length === 0) return null;
  return rowToDetail(rows[0]);
}

export async function getSorterById(id: string): Promise<SorterDetail | null> {
  const [rows] = await pool.execute<any[]>(
    `SELECT * FROM sorters WHERE id = ? LIMIT 1`,
    [id]
  );
  if (rows.length === 0) return null;
  return rowToDetail(rows[0]);
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createSorter(
  payload: TopologyPayload
): Promise<SorterDetail> {
  const id = nanoid(12);
  await pool.execute(
    `INSERT INTO sorters (id, sorter_id, sorter_name, constraints, nodes, edges)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      id,
      payload.sorter_id,
      payload.sorter_name,
      JSON.stringify(payload.global_constraints),
      JSON.stringify(payload.nodes),
      JSON.stringify(payload.edges),
    ]
  );
  const created = await getSorterById(id);
  return created!;
}

// ─── Update topology ──────────────────────────────────────────────────────────

export async function updateTopology(
  sorterId: string,
  payload: TopologyPayload
): Promise<SorterDetail | null> {
  const [result] = await pool.execute<any>(
    `UPDATE sorters
     SET sorter_name = ?, constraints = ?, nodes = ?, edges = ?
     WHERE sorter_id = ?`,
    [
      payload.sorter_name,
      JSON.stringify(payload.global_constraints),
      JSON.stringify(payload.nodes),
      JSON.stringify(payload.edges),
      sorterId,
    ]
  );
  if (result.affectedRows === 0) return null;
  return getSorter(sorterId);
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteSorter(sorterId: string): Promise<boolean> {
  const [result] = await pool.execute<any>(
    `DELETE FROM sorters WHERE sorter_id = ?`,
    [sorterId]
  );
  return result.affectedRows > 0;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rowToSummary(row: any): SorterSummary {
  return {
    id: row.id,
    sorter_id: row.sorter_id,
    sorter_name: row.sorter_name,
    node_count: Number(row.node_count ?? 0),
    edge_count: Number(row.edge_count ?? 0),
    created_at: row.created_at instanceof Date
      ? row.created_at.toISOString()
      : String(row.created_at),
    updated_at: row.updated_at instanceof Date
      ? row.updated_at.toISOString()
      : String(row.updated_at),
  };
}

function rowToDetail(row: any): SorterDetail {
  const nodes = typeof row.nodes === "string" ? JSON.parse(row.nodes) : row.nodes;
  const edges = typeof row.edges === "string" ? JSON.parse(row.edges) : row.edges;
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
    created_at: row.created_at instanceof Date
      ? row.created_at.toISOString()
      : String(row.created_at),
    updated_at: row.updated_at instanceof Date
      ? row.updated_at.toISOString()
      : String(row.updated_at),
  };
}
