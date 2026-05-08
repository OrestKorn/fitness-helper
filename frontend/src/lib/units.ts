export type Unit = "lbs" | "kg";

export const KG_RANGE = { min: 10, max: 200 } as const;
export const LBS_RANGE = { min: 22, max: 485 } as const;

export const lbsToKg = (lbs: number) => lbs * 0.45359237;
export const kgToLbs = (kg: number) => kg / 0.45359237;

export function rangeFor(unit: Unit) {
  return unit === "kg" ? KG_RANGE : LBS_RANGE;
}

export function toKg(value: number, unit: Unit): number {
  return unit === "kg" ? value : lbsToKg(value);
}

export function fromKg(kg: number, unit: Unit): number {
  return unit === "kg" ? kg : kgToLbs(kg);
}

export function isInRange(value: number, unit: Unit): boolean {
  if (!Number.isFinite(value)) return false;
  const { min, max } = rangeFor(unit);
  return value >= min && value <= max;
}
