/** Converts the backend's canonical duration seconds to rounded-up UI minutes. */
export function durationSecondsToMinutes(seconds?: number | null): number | undefined {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) return undefined;
  return Math.ceil(seconds / 60);
}
