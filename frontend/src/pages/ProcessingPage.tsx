import { useEffect, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { OnboardingShell } from "../components/OnboardingShell";
import { CircularProgress } from "../components/CircularProgress";
import { IndeterminateBar } from "../components/IndeterminateBar";
import { useOnboarding } from "../store/onboarding";
import { createJob, getJob } from "../api/client";
import { openJobSocket } from "../api/socket";

export function ProcessingPage() {
  const navigate = useNavigate();
  const { wish, weightKg, goalKg, jobId, status, progress, mode, result, error } = useOnboarding();
  const setJob = useOnboarding((s) => s.setJob);
  const applyUpdate = useOnboarding((s) => s.applyUpdate);
  const resetAll = useOnboarding((s) => s.resetAll);
  const resetJob = useOnboarding((s) => s.resetJob);

  const closerRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      closerRef.current?.();
      closerRef.current = null;
    },
    [],
  );

  if (!wish || !weightKg || !goalKg) return <Navigate to="/" replace />;

  const start = async (selectedMode: "ws" | "http") => {
    closerRef.current?.();
    closerRef.current = null;

    const job = await createJob({ wish, weightKg, goalKg });
    setJob(job.id, selectedMode);
    applyUpdate({
      status: job.status,
      progress: job.progress,
      result: job.result,
      error: job.error,
    });

    if (selectedMode === "ws") {
      const sock = openJobSocket(
        job.id,
        (msg) =>
          applyUpdate({
            status: msg.status,
            progress: msg.progress,
            result: msg.result,
            error: msg.error,
          }),
        (err) => applyUpdate({ status: "failed", progress: 0, error: err }),
      );
      closerRef.current = sock.close;
    } else {
      const interval = window.setInterval(async () => {
        try {
          const fresh = await getJob(job.id);
          applyUpdate({
            status: fresh.status,
            progress: fresh.progress,
            result: fresh.result,
            error: fresh.error,
          });
          if (fresh.status === "done" || fresh.status === "failed") {
            window.clearInterval(interval);
          }
        } catch (e) {
          applyUpdate({
            status: "failed",
            progress: 0,
            error: e instanceof Error ? e.message : "Polling failed",
          });
          window.clearInterval(interval);
        }
      }, 1000);
      closerRef.current = () => window.clearInterval(interval);
    }
  };

  const reset = () => {
    closerRef.current?.();
    closerRef.current = null;
    resetAll();
    navigate("/");
  };

  const restartChoices = () => {
    closerRef.current?.();
    closerRef.current = null;
    resetJob();
  };

  const inProgress = status === "queued" || status === "processing";
  const isDone = status === "done" && result;
  const isFailed = status === "failed";
  const isIdle = !jobId && status === "idle";

  return (
    <OnboardingShell step={4}>
      <h1 className="text-2xl font-bold mb-2 text-slate-800 text-center">
        Creating something good for you…
      </h1>
      <p className="text-sm text-slate-500 mb-8 text-center max-w-md">
        Run the job pipeline either over WebSocket (live %) or HTTP (polling).
      </p>

      {isIdle ? (
        <div className="flex flex-col sm:flex-row gap-4 mt-2">
          <button
            type="button"
            onClick={() => void start("ws")}
            className="px-6 py-3 rounded-full text-white font-semibold shadow-sm"
            style={{ background: "linear-gradient(90deg, #3fbf86, #2fa873)" }}
          >
            Start via WebSocket
          </button>
          <button
            type="button"
            onClick={() => void start("http")}
            className="px-6 py-3 rounded-full font-semibold shadow-sm border-2 border-brand-500 text-brand-600 bg-white"
          >
            Start via HTTP
          </button>
        </div>
      ) : null}

      {inProgress && mode === "ws" ? (
        <div className="mt-4">
          <CircularProgress percent={progress} label="Streaming progress over WebSocket" />
        </div>
      ) : null}

      {inProgress && mode === "http" ? (
        <div className="mt-6 flex flex-col items-center gap-3">
          <IndeterminateBar />
          <p className="text-sm text-slate-500">Polling /jobs/:id every second…</p>
        </div>
      ) : null}

      {isDone ? (
        <div className="mt-4 max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
          <p className="text-2xl mb-2">🎉</p>
          <p className="font-semibold text-slate-800 mb-1">{result.plan}</p>
          <p className="text-slate-700 mb-2">{result.weeklyTarget}</p>
          <p className="text-sm text-slate-500">{result.message}</p>
          <div className="mt-4 flex gap-3 justify-center">
            <button
              type="button"
              onClick={restartChoices}
              className="px-4 py-2 rounded-full font-semibold text-sm border border-slate-300 text-slate-600 bg-white"
            >
              Run again
            </button>
          </div>
        </div>
      ) : null}

      {isFailed ? (
        <div className="mt-4 max-w-md w-full bg-red-50 border border-red-200 rounded-2xl p-5 text-center">
          <p className="font-semibold text-red-700 mb-1">Job failed</p>
          <p className="text-sm text-red-600">{error ?? "Unknown error"}</p>
        </div>
      ) : null}

      <div className="mt-10">
        <button
          type="button"
          onClick={reset}
          className="text-sm text-slate-500 hover:text-slate-700 underline"
        >
          Reset
        </button>
      </div>

      {jobId ? (
        <p className="mt-2 text-xs text-slate-400 font-mono">job: {jobId}</p>
      ) : null}
    </OnboardingShell>
  );
}
