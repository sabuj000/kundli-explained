export type LocalTime = { year: number; month: number; day: number; hour: number; minute: number }

const formatters = new Map<string, Intl.DateTimeFormat>()
function formatter(timeZone: string) {
  let found = formatters.get(timeZone)
  if (!found) {
    found = new Intl.DateTimeFormat('en-US', {
      timeZone, calendar: 'gregory', numberingSystem: 'latn', hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    })
    formatters.set(timeZone, found)
  }
  return found
}

/** Milliseconds that clocks in this zone were ahead of UTC at this instant. */
function offsetAt(instant: number, timeZone: string) {
  const part: Record<string, number> = {}
  for (const { type, value } of formatter(timeZone).formatToParts(instant)) part[type] = Number(value)
  return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second) - Math.floor(instant / 1000) * 1000
}

/**
 * The instants at which clocks in this zone showed this local time.
 * Empty if a clock change skipped it, two if a clock change repeated it.
 */
export function localToInstants(local: LocalTime, timeZone: string): Date[] {
  const wall = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute)
  const day = 86_400_000
  const found = new Set<number>()
  for (const offset of [offsetAt(wall - day, timeZone), offsetAt(wall + day, timeZone)]) {
    if (offsetAt(wall - offset, timeZone) === offset) found.add(wall - offset)
  }
  return [...found].sort((a, b) => a - b).map((instant) => new Date(instant))
}
