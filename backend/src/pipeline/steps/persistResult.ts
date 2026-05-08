import type { PipelineStep } from "../types.js";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const persistResult: PipelineStep = {
  name: "persistResult",
  async run(ctx, report) {
    await sleep(400);
    await report(60);
    ctx.draft.message = "Mock result generated and stored.";
    await sleep(400);
    await report(100);
    return ctx;
  },
};
