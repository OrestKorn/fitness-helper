import { Router } from "express";
import { v4 as uuid } from "uuid";
import { createJob, getJob } from "../jobs/store.js";
import { startJob } from "../jobs/runner.js";
import type { JobInput } from "../jobs/types.js";

export const router = Router();

router.post("/jobs", (req, res) => {
  const { wish, weightKg, goalKg } = req.body ?? {};

  if (typeof wish !== "string" || !wish.trim()) {
    return res.status(400).json({ error: "wish is required" });
  }
  if (typeof weightKg !== "number" || !Number.isFinite(weightKg) || weightKg <= 0) {
    return res.status(400).json({ error: "weightKg must be a positive number" });
  }
  if (typeof goalKg !== "number" || !Number.isFinite(goalKg) || goalKg <= 0) {
    return res.status(400).json({ error: "goalKg must be a positive number" });
  }

  const input: JobInput = { wish, weightKg, goalKg };
  const id = uuid();
  const job = createJob(id, input);
  startJob(id);
  return res.status(201).json(job);
});

router.get("/jobs/:id", (req, res) => {
  const job = getJob(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found" });
  return res.json(job);
});
