import type { JobUpdateMessage } from "../types";

const BASE = import.meta.env.VITE_WS_BASE ?? "ws://localhost:8080";

export interface JobSocket {
  close: () => void;
}

export function openJobSocket(
  jobId: string,
  onUpdate: (msg: JobUpdateMessage) => void,
  onError?: (err: string) => void,
): JobSocket {
  const ws = new WebSocket(`${BASE}/ws?jobId=${encodeURIComponent(jobId)}`);
  ws.addEventListener("message", (event) => {
    try {
      const msg = JSON.parse(String(event.data));
      if (msg?.type === "update") onUpdate(msg as JobUpdateMessage);
      else if (msg?.type === "error" && onError) onError(String(msg.error));
    } catch {
      // ignore malformed frames
    }
  });
  ws.addEventListener("error", () => onError?.("WebSocket error"));
  return {
    close: () => {
      if (ws.readyState === ws.OPEN || ws.readyState === ws.CONNECTING) ws.close();
    },
  };
}
