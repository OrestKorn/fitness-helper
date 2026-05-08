import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { OnboardingShell } from "../components/OnboardingShell";
import { ContinueButton } from "../components/ContinueButton";
import { UnitToggle } from "../components/UnitToggle";
import { useOnboarding } from "../store/onboarding";
import { fromKg, isInRange, rangeFor, toKg, type Unit } from "../lib/units";

export function WeightPage() {
  const navigate = useNavigate();
  const weightKg = useOnboarding((s) => s.weightKg);
  const setWeight = useOnboarding((s) => s.setWeight);

  const [unit, setUnit] = useState<Unit>("lbs");
  const [text, setText] = useState<string>(() =>
    weightKg ? Math.round(fromKg(weightKg, "lbs")).toString() : "",
  );
  const [touched, setTouched] = useState(false);

  const value = Number(text);
  const valid = text.trim() !== "" && isInRange(value, unit);
  const { min, max } = rangeFor(unit);

  useEffect(() => {
    if (!weightKg) return;
    setText(Math.round(fromKg(weightKg, unit)).toString());
  }, [unit, weightKg]);

  const showError = useMemo(() => touched && text !== "" && !valid, [touched, text, valid]);

  const submit = () => {
    if (!valid) {
      setTouched(true);
      return;
    }
    setWeight(toKg(value, unit));
    navigate("/goal-weight");
  };

  return (
    <OnboardingShell step={2}>
      <h1 className="text-2xl font-bold mb-8 text-slate-800 text-center">What is your weight?</h1>

      <div className="mb-8">
        <UnitToggle unit={unit} onChange={setUnit} />
      </div>

      <div className="flex items-end gap-2 border-b-2 pb-1"
        style={{ borderColor: showError ? "#dc2626" : "#94a3b8" }}>
        <input
          inputMode="numeric"
          autoFocus
          value={text}
          placeholder="Weight"
          onBlur={() => setTouched(true)}
          onChange={(e) => setText(e.target.value.replace(/[^\d.]/g, ""))}
          className="bg-transparent outline-none text-3xl font-semibold w-40 text-center placeholder:text-slate-400"
        />
        <span className="text-2xl font-semibold text-slate-700 pb-1">{unit}</span>
      </div>

      <p className={`mt-3 text-sm ${showError ? "text-red-600" : "text-slate-500"}`}>
        {showError
          ? `Please enter a value between ${min} ${unit} and ${max} ${unit}`
          : <>Please enter a value between <strong>{min} {unit}</strong> and <strong>{max} {unit}</strong></>}
      </p>

      <div className="mt-auto pt-16">
        <ContinueButton disabled={!valid} onClick={submit} />
      </div>
    </OnboardingShell>
  );
}
