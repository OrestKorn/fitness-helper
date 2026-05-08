import type { PipelineStep } from "../types.js";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const computePlan: PipelineStep = {
  name: "computePlan",
  async run(ctx, report) {
    const { weightKg, goalKg, wish } = ctx.input;
    const delta = goalKg - weightKg;
    const direction = delta < 0 ? "lose" : delta > 0 ? "gain" : "maintain";
    const weeks = Math.max(1, Math.round(Math.abs(delta) / 0.5));

    await sleep(500);
    await report(50);

    ctx.draft.plan = `${direction === "maintain" ? "Maintenance" : `${direction[0].toUpperCase()}${direction.slice(1)}`} plan for "${wish}"`;
    ctx.draft.weeklyTarget =
      direction === "maintain"
        ? "Hold current weight with balanced nutrition"
        : `${direction === "lose" ? "-" : "+"}0.5 kg / week over ${weeks} week${weeks === 1 ? "" : "s"}`;

    await sleep(500);
    await report(100);
    return ctx;
  },
};
