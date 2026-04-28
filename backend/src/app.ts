import "dotenv/config";
import express from "express";
import cors from "cors";
import { instancesRouter } from "./routes/instances";
import { bucketsRouter } from "./routes/buckets";
import { cisResultsRouter } from "./routes/cisResults";
import { scanRouter } from "./routes/scan";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json());

app.use("/instances", instancesRouter);
app.use("/buckets", bucketsRouter);
app.use("/cis-results", cisResultsRouter);
app.use("/scan", scanRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`[server] Running on http://localhost:${PORT}`);
});
