import { EventEmitter } from "node:events";
import type { Job } from "./types.js";

const bus = new EventEmitter();
bus.setMaxListeners(0);

const channel = (jobId: string) => `job:${jobId}`;

export function emitJobUpdate(job: Job): void {
  bus.emit(channel(job.id), job);
}

export function subscribeJob(jobId: string, listener: (job: Job) => void): () => void {
  bus.on(channel(jobId), listener);
  return () => bus.off(channel(jobId), listener);
}
