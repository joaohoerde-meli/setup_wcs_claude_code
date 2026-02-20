import app from "./app";
import { initDb } from "./db/connection";

const PORT = parseInt(process.env.PORT ?? "3001");

async function main() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`[WCS Backend] Running on http://localhost:${PORT}`);
      console.log(`  → Sorters API:  http://localhost:${PORT}/api/sorters`);
      console.log(`  → Topology API: http://localhost:${PORT}/api/topology/:sorterId`);
    });
  } catch (err) {
    console.error("[WCS Backend] Failed to start:", err);
    process.exit(1);
  }
}

main();
