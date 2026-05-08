import { useNavigate } from "react-router-dom";
import { OnboardingShell } from "../components/OnboardingShell";
import { ContinueButton } from "../components/ContinueButton";
import { useOnboarding } from "../store/onboarding";

const OPTIONS = [
  { id: "live-healthier", emoji: "😌", label: "Live healthier" },
  { id: "lose-weight", emoji: "😣", label: "Lose weight" },
  { id: "get-in-shape", emoji: "⚖️", label: "Get in shape" },
  { id: "improve-wellness", emoji: "💚", label: "Improve wellness" },
  { id: "boost-confidence", emoji: "😊", label: "Boost confidence" },
];

export function WishPage() {
  const navigate = useNavigate();
  const wish = useOnboarding((s) => s.wish);
  const setWish = useOnboarding((s) => s.setWish);

  return (
    <OnboardingShell step={1} showBack={false}>
      <h1 className="text-2xl font-bold mb-8 text-slate-800 text-center">
        What is your main wish?
      </h1>
      <div className="w-full max-w-md flex flex-col gap-3">
        {OPTIONS.map((opt) => {
          const active = opt.label === wish;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setWish(opt.label)}
              className={`flex items-center gap-3 bg-white rounded-2xl px-5 py-4 text-left transition shadow-sm border ${
                active ? "border-brand-500 ring-2 ring-brand-400/30" : "border-transparent"
              }`}
            >
              <span className="text-xl">{opt.emoji}</span>
              <span className="font-medium text-slate-700">{opt.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-10">
        <ContinueButton disabled={!wish} onClick={() => navigate("/weight")} />
      </div>
    </OnboardingShell>
  );
}
