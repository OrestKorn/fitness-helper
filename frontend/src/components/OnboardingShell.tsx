import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  step: number;
  totalSteps?: number;
  children: ReactNode;
  showBack?: boolean;
}

export function OnboardingShell({ step, totalSteps = 4, children, showBack = true }: Props) {
  const navigate = useNavigate();
  const percent = Math.max(4, Math.round((step / totalSteps) * 100));

  return (
    <div className="min-h-full flex flex-col">
      <header className="px-8 py-4 text-sm text-slate-400 tracking-wide">Onboarding</header>
      <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center gap-4">
        {showBack ? (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-slate-500 hover:text-slate-800 text-xl px-1"
            aria-label="Back"
          >
            &lsaquo;
          </button>
        ) : (
          <span className="w-4" />
        )}
        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${percent}%`,
              background: "linear-gradient(90deg, #3fbf86, #2fa873)",
            }}
          />
        </div>
      </div>
      <main className="flex-1 flex flex-col items-center px-6 py-10 max-w-3xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
