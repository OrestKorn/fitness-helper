import type { Job } from "../types";

const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

export async function createJob(input: {
  wish: string;
  weightKg: number;
  goalKg: number;
}): Promise<Job> {
  const res = await fetch(`${BASE}/jobs`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`POST /jobs failed: ${res.status}`);
  return (await res.json()) as Job;
}

export async function getJob(id: string): Promise<Job> {
  const res = await fetch(`${BASE}/jobs/${id}`);
  if (!res.ok) throw new Error(`GET /jobs/${id} failed: ${res.status}`);
  return (await res.json()) as Job;
}
