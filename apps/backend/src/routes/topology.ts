/**
 * Public topology endpoint – consumed by other services.
 *
 * GET /topology/:sorterId
 *   Returns the full topology graph for a given sorter.
 *   Response is the canonical TopologyPayload shape (nodes + edges + constraints).
 */

import { Router } from "express";
import * as svc from "../services/topology.service";

const router = Router();

router.get("/:sorterId", async (req, res, next) => {
  try {
    const sorter = await svc.getSorter(req.params.sorterId);
    if (!sorter) {
      res.status(404).json({ error: "Topology not found for this sorter_id." });
      return;
    }

    const response = {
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
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
});

export default router;
