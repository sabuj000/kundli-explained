// Stops one visitor from using up the free quota. Kept in memory, so each server instance counts separately.
const WINDOW_MS = 10 * 60_000
const LIMIT = 15
const visits = new Map<string, number[]>()

/** Seconds to wait, or 0 if the visitor may ask now. */
export function secondsToWait(visitor: string, now = Date.now()): number {
  for (const [key, times] of visits) if (now - times[times.length - 1] > WINDOW_MS) visits.delete(key)
  const recent = (visits.get(visitor) ?? []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= LIMIT) return Math.ceil((recent[0] + WINDOW_MS - now) / 1000)
  visits.set(visitor, [...recent, now])
  return 0
}
