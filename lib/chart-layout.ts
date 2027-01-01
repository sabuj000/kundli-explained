import type { Placements } from './astro/chart'
import { houseOf, PLANETS, type Planet } from './astro/zodiac'

type Point = [number, number]
type Shape = { points: Point[]; centre: Point; number: Point }

/** North Indian layout on a 100 by 100 square. Houses stay in place and run anticlockwise from the top diamond.
 * Each has an outline, a centre for its planets, and a corner for its sign number. */
const SHAPES: Shape[] = [
  { points: [[50, 0], [25, 25], [50, 50], [75, 25]], centre: [50, 23], number: [50, 45] },
  { points: [[0, 0], [50, 0], [25, 25]], centre: [25, 8], number: [25, 21] },
  { points: [[0, 0], [0, 50], [25, 25]], centre: [9, 25], number: [21, 25] },
  { points: [[0, 50], [25, 25], [50, 50], [25, 75]], centre: [24, 50], number: [45, 50] },
  { points: [[0, 50], [0, 100], [25, 75]], centre: [9, 75], number: [21, 75] },
  { points: [[0, 100], [50, 100], [25, 75]], centre: [25, 92], number: [25, 79.5] },
  { points: [[50, 50], [25, 75], [50, 100], [75, 75]], centre: [50, 77], number: [50, 55] },
  { points: [[50, 100], [100, 100], [75, 75]], centre: [75, 92], number: [75, 79.5] },
  { points: [[100, 100], [100, 50], [75, 75]], centre: [91, 75], number: [79, 75] },
  { points: [[50, 50], [75, 25], [100, 50], [75, 75]], centre: [76, 50], number: [55, 50] },
  { points: [[100, 50], [100, 0], [75, 25]], centre: [91, 25], number: [79, 25] },
  { points: [[100, 0], [50, 0], [75, 25]], centre: [75, 8], number: [75, 21] },
]

export type House = Shape & { house: number; sign: number | null; planets: Planet[] }

export function housesOf(chart: Placements | null): House[] {
  const ascendant = chart?.ascendant ?? null
  return SHAPES.map((shape, i) => ({
    ...shape,
    house: i + 1,
    sign: ascendant === null ? null : (ascendant + i) % 12,
    planets: ascendant === null || !chart ? [] : PLANETS.filter((p) => chart.planets[p].sign !== null && houseOf(chart.planets[p].sign!, ascendant) === i + 1),
  }))
}

/** Lays planets out in short rows so a crowded house stays readable. */
export function planetRows({ house, planets, centre }: House): { size: number; rows: { y: number; planets: Planet[] }[] } {
  const wide = [1, 4, 7, 10].includes(house)
  const horizontal = centre[0] > 15 && centre[0] < 85
  const perRow = wide ? 3 : horizontal ? 5 : 2
  const size = planets.length > 4 ? 4 : 5
  const count = Math.ceil(planets.length / perRow)
  return {
    size,
    rows: Array.from({ length: count }, (_, r) => ({
      y: centre[1] + 1.6 + (r - (count - 1) / 2) * (size + 1.6),
      planets: planets.slice(r * perRow, (r + 1) * perRow),
    })),
  }
}
