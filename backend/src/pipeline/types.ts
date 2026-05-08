import type { JobInput, JobResult } from "../jobs/types.js";

export interface PipelineContext {
  input: JobInput;
  draft: Partial<JobResult>;
}

export type ReportProgress = (percentWithinStep: number) => Promise<void>;

export interface PipelineStep {
  name: string;
  run: (ctx: PipelineContext, report: ReportProgress) => Promise<PipelineContext>;
}
