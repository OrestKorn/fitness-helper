import type { PipelineStep } from "../types.js";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const validateInput: PipelineStep = {
  name: "validateInput",
  async run(ctx, report) {
    await sleep(400);
    await report(40);
    if (!ctx.input.wish) throw new Error("Missing wish");
    if (ctx.input.weightKg <= 0) throw new Error("Invalid weight");
    if (ctx.input.goalKg <= 0) throw new Error("Invalid goal weight");
    await sleep(400);
    await report(100);
    return ctx;
  },
};
