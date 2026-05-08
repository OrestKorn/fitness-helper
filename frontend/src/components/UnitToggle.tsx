import type { Unit } from "../lib/units";

interface Props {
  unit: Unit;
  onChange: (unit: Unit) => void;
}

export function UnitToggle({ unit, onChange }: Props) {
  return (
    <div className="inline-flex bg-white border border-slate-200 rounded-full p-1 shadow-sm">
      {(["lbs", "kg"] as const).map((u) => {
        const active = u === unit;
        return (
          <button
            key={u}
            type="button"
            onClick={() => onChange(u)}
            className={`px-5 py-1.5 text-sm font-semibold rounded-full transition ${
              active ? "text-white" : "text-slate-500"
            }`}
            style={
              active
                ? { background: "linear-gradient(90deg, #3fbf86, #2fa873)" }
                : undefined
            }
          >
            {u}
          </button>
        );
      })}
    </div>
  );
}
