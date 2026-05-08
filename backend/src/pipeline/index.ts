import type { JobInput, JobResult } from "../jobs/types.js";
import { steps } from "./steps.js";
import type { PipelineContext } from "./types.js";

export interface PipelineHooks {
  onProgress: (percent: number) => Promise<void> | void;
}

export async function runPipeline(input: JobInput, hooks: PipelineHooks): Promise<JobResult> {
  const total = steps.length;
  if (total === 0) throw new Error("No pipeline steps registered");

  const slice = 100 / total;
  let ctx: PipelineContext = { input, draft: {} };

  for (let i = 0; i < total; i++) {
    const step = steps[i];
    const base = i * slice;
    const report = async (percentWithinStep: number) => {
      const clamped = Math.max(0, Math.min(100, percentWithinStep));
      const overall = Math.min(99, Math.floor(base + (clamped / 100) * slice));
      await hooks.onProgress(overall);
    };
    ctx = await step.run(ctx, report);
  }

  const { plan, weeklyTarget, message } = ctx.draft;
  if (!plan || !weeklyTarget || !message) {
    throw new Error("Pipeline finished with incomplete result");
  }
  return { plan, weeklyTarget, message };
}
