export function isHighBP(systolic: number, diastolic: number): boolean {
  return systolic > 140 || diastolic > 90;
}
