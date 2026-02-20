import { Router } from "express";
import { z } from "zod";
import * as svc from "../services/topology.service";

const router = Router();

// ─── Schemas ──────────────────────────────────────────────────────────────────

const topologyPayloadSchema = z.object({
  sorter_id: z.string().min(1),
  sorter_name: z.string(),
  global_constraints: z.object({
    max_tu_weight_kg: z.number().positive(),
    max_tu_dimensions_cm: z.object({
      length: z.number().positive(),
      width: z.number().positive(),
      height: z.number().positive(),
    }),
    tu_unit: z.enum(["MU", "Shipment"]),
    reject_output_node_id: z.string(),
    oversized_policy: z.enum(["allow", "deny"]),
  }),
  nodes: z.array(z.any()),
  edges: z.array(z.any()),
});

// ─── GET /sorters ─────────────────────────────────────────────────────────────

router.get("/", async (_req, res, next) => {
  try {
    const sorters = await svc.listSorters();
    res.json(sorters);
  } catch (err) {
    next(err);
  }
});

// ─── GET /sorters/:sorterId ───────────────────────────────────────────────────

router.get("/:sorterId", async (req, res, next) => {
  try {
    const sorter = await svc.getSorter(req.params.sorterId);
    if (!sorter) {
      res.status(404).json({ error: "Sorter not found." });
      return;
    }
    res.json(sorter);
  } catch (err) {
    next(err);
  }
});

// ─── POST /sorters ────────────────────────────────────────────────────────────

router.post("/", async (req, res, next) => {
  try {
    const parsed = topologyPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid payload.", details: parsed.error.flatten() });
      return;
    }
    const created = await svc.createSorter(parsed.data as any);
    res.status(201).json(created);
  } catch (err: any) {
    if (err?.code === "ER_DUP_ENTRY") {
      res.status(409).json({ error: "A sorter with this sorter_id already exists." });
      return;
    }
    next(err);
  }
});

// ─── PUT /sorters/:sorterId/topology ─────────────────────────────────────────

router.put("/:sorterId/topology", async (req, res, next) => {
  try {
    const parsed = topologyPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid payload.", details: parsed.error.flatten() });
      return;
    }
    const updated = await svc.updateTopology(req.params.sorterId, parsed.data as any);
    if (!updated) {
      res.status(404).json({ error: "Sorter not found." });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /sorters/:sorterId ────────────────────────────────────────────────

router.delete("/:sorterId", async (req, res, next) => {
  try {
    const deleted = await svc.deleteSorter(req.params.sorterId);
    if (!deleted) {
      res.status(404).json({ error: "Sorter not found." });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
