export type JobStatus = "queued" | "processing" | "done" | "failed";

export interface JobInput {
  wish: string;
  weightKg: number;
  goalKg: number;
}

export interface JobResult {
  plan: string;
  weeklyTarget: string;
  message: string;
}

export interface Job {
  id: string;
  status: JobStatus;
  progress: number;
  input: JobInput;
  result: JobResult | null;
  error: string | null;
  createdAt: number;
  updatedAt: number;
}
