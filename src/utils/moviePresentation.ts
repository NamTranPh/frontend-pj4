export function isNewMovie(value?: string | null, now = Date.now()): boolean {
  if (!value) return false;
  const created = Date.parse(value);
  return Number.isFinite(created) && created <= now && now - created <= 7 * 24 * 60 * 60 * 1000;
}

export function clampProgress(value?: number | null): number {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value ?? 0)) : 0;
}
