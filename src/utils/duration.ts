/** Converts the backend's canonical duration seconds to rounded-up UI minutes. */
export function durationSecondsToMinutes(
  seconds?: number | null,
): number | undefined {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0)
    return undefined;
  return Math.ceil(seconds / 60);
}

/** Formats UI duration minutes as a readable hour/minute label. */
export function formatDurationMinutes(
  minutes?: number | null,
): string | undefined {
  if (minutes == null || !Number.isFinite(minutes) || minutes <= 0)
    return undefined;

  const totalMinutes = Math.ceil(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (hours === 0) return `${totalMinutes} phút`;
  if (remainingMinutes === 0) return `${hours} giờ`;
  return `${hours} giờ ${remainingMinutes} phút`;
}
