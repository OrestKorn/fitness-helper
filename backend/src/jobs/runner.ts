import { runPipeline } from "../pipeline/index.js";
import { emitJobUpdate } from "./events.js";
import { getJob, updateJob } from "./store.js";

export function startJob(id: string): void {
  queueMicrotask(() => {
    void execute(id);
  });
}

async function execute(id: string): Promise<void> {
  const initial = getJob(id);
  if (!initial) return;

  const processing = updateJob(id, { status: "processing", progress: 0 });
  emitJobUpdate(processing);

  try {
    const result = await runPipeline(initial.input, {
      onProgress: async (percent) => {
        const updated = updateJob(id, { progress: percent });
        emitJobUpdate(updated);
      },
    });
    const done = updateJob(id, { status: "done", progress: 100, result });
    emitJobUpdate(done);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const failed = updateJob(id, { status: "failed", error: message });
    emitJobUpdate(failed);
  }
}
