import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sortersRouter from "./routes/sorters";
import topologyRouter from "./routes/topology";
import topologyExitsRouter from "./routes/topology-exits";
import { errorHandler } from "./middleware/error-handler";

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000" }));
app.use(express.json({ limit: "2mb" }));

// ─── Routes ───────────────────────────────────────────────────────────────────

app.get("/health", (_req, res) => {
  res.json({ status: "ok", ts: new Date().toISOString() });
});

app.use("/api/sorters", sortersRouter);

// Public topology endpoint – for other services
app.use("/api/topology", topologyRouter);

// Exit nodes only – nodes with no outgoing edges
app.use("/api/topology_exits", topologyExitsRouter);

// ─── Error handler ────────────────────────────────────────────────────────────

app.use(errorHandler);

export default app;
