/**
 * GET /api/topology_exits/:sorterId
 *
 * Returns only the exit nodes of a sorter's topology.
 * An exit node is a node that has no outgoing edges (i.e. it is a terminal/leaf node).
 */

import { Router } from "express";
import * as svc from "../services/topology.service";

const router = Router();

router.get("/:sorterId", (req, res, next) => {
  try {
    const sorter = svc.getSorter(req.params.sorterId);
    if (!sorter) {
      res.status(404).json({ error: "Sorter not found." });
      return;
    }

    // Set of node IDs that have at least one outgoing edge
    const nodesWithOutgoing = new Set(sorter.edges.map((e) => e.from));

    // Exit nodes: nodes whose ID never appears as the source of an edge
    const exits = sorter.nodes
      .filter((n) => !nodesWithOutgoing.has(n.id))
      .map(({ id, name, capacity }) => ({ id, name, capacity }));

    res.json({
      sorter_id: sorter.sorter_id,
      sorter_name: sorter.sorter_name,
      exits,
      _meta: {
        exit_count: exits.length,
        total_nodes: sorter.nodes.length,
        updated_at: sorter.updated_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
