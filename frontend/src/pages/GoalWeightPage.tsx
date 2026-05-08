import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { OnboardingShell } from "../components/OnboardingShell";
import { ContinueButton } from "../components/ContinueButton";
import { UnitToggle } from "../components/UnitToggle";
import { useOnboarding } from "../store/onboarding";
import { fromKg, isInRange, rangeFor, toKg, type Unit } from "../lib/units";

export function GoalWeightPage() {
  const navigate = useNavigate();
  const weightKg = useOnboarding((s) => s.weightKg);
  const goalKg = useOnboarding((s) => s.goalKg);
  const setGoal = useOnboarding((s) => s.setGoal);

  const [unit, setUnit] = useState<Unit>("kg");
  const [text, setText] = useState<string>(() =>
    goalKg ? Math.round(fromKg(goalKg, "kg")).toString() : "",
  );
  const [touched, setTouched] = useState(false);

  if (!weightKg) return <Navigate to="/weight" replace />;

  const value = Number(text);
  const inRange = isInRange(value, unit);
  const valueKg = inRange ? toKg(value, unit) : NaN;
  const sameAsCurrent = Number.isFinite(valueKg) && Math.abs(valueKg - weightKg) < 0.01;
  const valid = text.trim() !== "" && inRange && !sameAsCurrent;

  const { min, max } = rangeFor(unit);

  useEffect(() => {
    if (!goalKg) return;
    setText(Math.round(fromKg(goalKg, unit)).toString());
  }, [unit, goalKg]);

  const goalNote = useMemo(() => {
    if (!Number.isFinite(valueKg) || !inRange) return null;
    const delta = valueKg - weightKg;
    if (Math.abs(delta) < 0.01) return null;
    const pct = Math.abs(Math.round((delta / weightKg) * 100));
    const direction = delta < 0 ? "Lose" : "Gain";
    return {
      title: `Goal: ${direction} ${pct}% of your weight`,
      copy:
        delta < 0
          ? "Even small, steady changes can make a meaningful difference. We'll support you with a balanced plan to help you feel lighter, healthier, and more confident over time."
          : "Steady muscle-friendly gains feel best long-term. We'll support you with a structured plan that prioritizes recovery and consistency.",
    };
  }, [valueKg, inRange, weightKg]);

  const showError = touched && text !== "" && (!inRange || sameAsCurrent);

  const submit = () => {
    if (!valid) {
      setTouched(true);
      return;
    }
    setGoal(valueKg);
    navigate("/processing");
  };

  return (
    <OnboardingShell step={3}>
      <h1 className="text-2xl font-bold mb-8 text-slate-800 text-center">
        What is your <span className="text-brand-500">goal</span> weight?
      </h1>

      <div className="mb-8">
        <UnitToggle unit={unit} onChange={setUnit} />
      </div>

      <div className="flex items-end gap-2 border-b-2 pb-1"
        style={{ borderColor: showError ? "#dc2626" : "#94a3b8" }}>
        <input
          inputMode="numeric"
          autoFocus
          value={text}
          placeholder="Goal weight"
          onBlur={() => setTouched(true)}
          onChange={(e) => setText(e.target.value.replace(/[^\d.]/g, ""))}
          className="bg-transparent outline-none text-3xl font-semibold w-44 text-center placeholder:text-slate-400"
        />
        <span className="text-2xl font-semibold text-slate-700 pb-1">{unit}</span>
      </div>

      <p className={`mt-3 text-sm ${showError ? "text-red-600" : "text-slate-500"}`}>
        {showError
          ? sameAsCurrent
            ? "Goal weight must differ from your current weight"
            : `Please enter a value from ${min} ${unit} to ${max} ${unit}`
          : <>Please enter a value from <strong>{min} {unit}</strong> to <strong>{max} {unit}</strong></>}
      </p>

      {goalNote ? (
        <div className="mt-6 max-w-md w-full bg-white border border-slate-200 rounded-2xl p-5 text-center shadow-sm">
          <p className="font-semibold text-slate-800 mb-2">⚖️ {goalNote.title}</p>
          <p className="text-sm text-slate-500 leading-relaxed">{goalNote.copy}</p>
        </div>
      ) : null}

      <div className="mt-auto pt-12">
        <ContinueButton disabled={!valid} onClick={submit} />
      </div>
    </OnboardingShell>
  );
}
