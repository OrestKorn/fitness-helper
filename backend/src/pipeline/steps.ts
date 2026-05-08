import type { PipelineStep } from "./types.js";
import { validateInput } from "./steps/validateInput.js";
import { computePlan } from "./steps/computePlan.js";
import { persistResult } from "./steps/persistResult.js";

export const steps: PipelineStep[] = [validateInput, computePlan, persistResult];
