import express from "express";
import dotenv from "dotenv";
import transcribeRouter from "./routes/transcribe";
import { transcriptionWorker } from "./queue/transcriptionQueue";

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());


app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});


app.use("/api", transcribeRouter);


app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Route not found." },
  });
});


app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[Server] Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: { code: "UNKNOWN_ERROR", message: "Internal server error." },
  });
});

const server = app.listen(PORT, () => {
  console.log(`[Server]  Running on http://localhost:${PORT}`);
  console.log(`[Server] Worker ready — concurrency: 5`);
});


const shutdown = async () => {
  console.log("[Server] Shutting down gracefully...");
  await transcriptionWorker.close();
  server.close(() => {
    console.log("[Server] HTTP server closed.");
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);