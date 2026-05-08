export type JobStatus = "queued" | "processing" | "done" | "failed";

export interface JobResult {
  plan: string;
  weeklyTarget: string;
  message: string;
}

export interface Job {
  id: string;
  status: JobStatus;
  progress: number;
  input: { wish: string; weightKg: number; goalKg: number };
  result: JobResult | null;
  error: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface JobUpdateMessage {
  type: "update";
  id: string;
  status: JobStatus;
  progress: number;
  result: JobResult | null;
  error: string | null;
}
