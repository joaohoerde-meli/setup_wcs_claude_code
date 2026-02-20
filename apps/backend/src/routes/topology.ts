/**
 * Public topology endpoint – consumed by other services.
 *
 * GET /api/topology/:sorterId
 *   Returns the full topology graph for a given sorter.
 */

import { Router } from "express";
import * as svc from "../services/topology.service";

const router = Router();

router.get("/:sorterId", (req, res, next) => {
  try {
    const sorter = svc.getSorter(req.params.sorterId);
    if (!sorter) {
      res.status(404).json({ error: "Topology not found for this sorter_id." });
      return;
    }

    res.json({
      sorter_id: sorter.sorter_id,
      sorter_name: sorter.sorter_name,
      global_constraints: sorter.global_constraints,
      nodes: sorter.nodes,
      edges: sorter.edges,
      _meta: {
        node_count: sorter.node_count,
        edge_count: sorter.edge_count,
        updated_at: sorter.updated_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
