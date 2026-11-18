export function pixelStep(elapsed: number): number | null {
  if (elapsed >= 1000) return null;
  return [8, 16, 32, 64][Math.max(0, Math.min(3, Math.floor(elapsed / 250)))];
}
