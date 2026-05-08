import type { Server } from "node:http";
import { WebSocketServer } from "ws";
import { subscribeJob } from "../jobs/events.js";
import { getJob } from "../jobs/store.js";
import type { Job } from "../jobs/types.js";

const serialize = (job: Job) =>
  JSON.stringify({
    type: "update",
    id: job.id,
    status: job.status,
    progress: job.progress,
    result: job.result,
    error: job.error,
  });

export function attachWebSocket(server: Server): void {
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname !== "/ws") {
      socket.destroy();
      return;
    }
    const jobId = url.searchParams.get("jobId");
    if (!jobId) {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit("connection", ws, jobId);
    });
  });

  wss.on("connection", (ws, jobId: string) => {
    const current = getJob(jobId);
    if (!current) {
      ws.send(JSON.stringify({ type: "error", error: "Job not found" }));
      ws.close();
      return;
    }

    ws.send(serialize(current));
    if (current.status === "done" || current.status === "failed") {
      ws.close();
      return;
    }

    const unsubscribe = subscribeJob(jobId, (job) => {
      if (ws.readyState !== ws.OPEN) return;
      ws.send(serialize(job));
      if (job.status === "done" || job.status === "failed") {
        ws.close();
      }
    });

    ws.on("close", unsubscribe);
  });
}
