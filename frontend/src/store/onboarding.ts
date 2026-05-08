import { create } from "zustand";
import type { JobResult, JobStatus } from "../types";

export interface OnboardingState {
  wish: string | null;
  weightKg: number | null;
  goalKg: number | null;

  jobId: string | null;
  status: JobStatus | "idle";
  progress: number;
  result: JobResult | null;
  error: string | null;
  mode: "ws" | "http" | null;

  setWish: (wish: string) => void;
  setWeight: (kg: number) => void;
  setGoal: (kg: number) => void;
  setJob: (jobId: string, mode: "ws" | "http") => void;
  applyUpdate: (patch: {
    status: JobStatus;
    progress: number;
    result?: JobResult | null;
    error?: string | null;
  }) => void;
  resetJob: () => void;
  resetAll: () => void;
}

const initial = {
  wish: null,
  weightKg: null,
  goalKg: null,
  jobId: null,
  status: "idle" as const,
  progress: 0,
  result: null,
  error: null,
  mode: null,
};

export const useOnboarding = create<OnboardingState>((set) => ({
  ...initial,
  setWish: (wish) => set({ wish }),
  setWeight: (kg) => set({ weightKg: kg }),
  setGoal: (kg) => set({ goalKg: kg }),
  setJob: (jobId, mode) =>
    set({ jobId, mode, status: "queued", progress: 0, result: null, error: null }),
  applyUpdate: ({ status, progress, result, error }) =>
    set({
      status,
      progress,
      result: result ?? null,
      error: error ?? null,
    }),
  resetJob: () =>
    set({ jobId: null, mode: null, status: "idle", progress: 0, result: null, error: null }),
  resetAll: () => set({ ...initial }),
}));
