import { db } from "../db.js";
import type { Job, JobInput, JobResult, JobStatus } from "./types.js";

interface Row {
  id: string;
  status: JobStatus;
  progress: number;
  input: string;
  result: string | null;
  error: string | null;
  createdAt: number;
  updatedAt: number;
}

const insertStmt = db.prepare(`
  INSERT INTO jobs (id, status, progress, input, result, error, createdAt, updatedAt)
  VALUES (@id, @status, @progress, @input, NULL, NULL, @createdAt, @updatedAt)
`);

const selectStmt = db.prepare(`SELECT * FROM jobs WHERE id = ?`);

const updateStmt = db.prepare(`
  UPDATE jobs
  SET status = @status,
      progress = @progress,
      result = @result,
      error = @error,
      updatedAt = @updatedAt
  WHERE id = @id
`);

const rowToJob = (row: Row): Job => ({
  id: row.id,
  status: row.status,
  progress: row.progress,
  input: JSON.parse(row.input) as JobInput,
  result: row.result ? (JSON.parse(row.result) as JobResult) : null,
  error: row.error,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

export function createJob(id: string, input: JobInput): Job {
  const now = Date.now();
  insertStmt.run({
    id,
    status: "queued",
    progress: 0,
    input: JSON.stringify(input),
    createdAt: now,
    updatedAt: now,
  });
  return {
    id,
    status: "queued",
    progress: 0,
    input,
    result: null,
    error: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function getJob(id: string): Job | null {
  const row = selectStmt.get(id) as Row | undefined;
  return row ? rowToJob(row) : null;
}

export interface JobUpdate {
  status?: JobStatus;
  progress?: number;
  result?: JobResult | null;
  error?: string | null;
}

export function updateJob(id: string, patch: JobUpdate): Job {
  const current = getJob(id);
  if (!current) throw new Error(`Job ${id} not found`);
  const next: Job = {
    ...current,
    ...patch,
    result: patch.result === undefined ? current.result : patch.result,
    error: patch.error === undefined ? current.error : patch.error,
    updatedAt: Date.now(),
  };
  updateStmt.run({
    id,
    status: next.status,
    progress: next.progress,
    result: next.result ? JSON.stringify(next.result) : null,
    error: next.error,
    updatedAt: next.updatedAt,
  });
  return next;
}
