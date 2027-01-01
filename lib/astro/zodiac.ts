export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const
export const SIGNS_SANSKRIT = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'] as const

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
] as const

export const PLANETS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as const
export type Planet = (typeof PLANETS)[number]

export const PLANET_NAMES: Record<Planet, { name: string; short: string; sanskrit: string }> = {
  sun: { name: 'Sun', short: 'Su', sanskrit: 'Surya' },
  moon: { name: 'Moon', short: 'Mo', sanskrit: 'Chandra' },
  mars: { name: 'Mars', short: 'Ma', sanskrit: 'Mangala' },
  mercury: { name: 'Mercury', short: 'Me', sanskrit: 'Budha' },
  jupiter: { name: 'Jupiter', short: 'Ju', sanskrit: 'Guru' },
  venus: { name: 'Venus', short: 'Ve', sanskrit: 'Shukra' },
  saturn: { name: 'Saturn', short: 'Sa', sanskrit: 'Shani' },
  rahu: { name: 'Rahu', short: 'Ra', sanskrit: 'north lunar node' },
  ketu: { name: 'Ketu', short: 'Ke', sanskrit: 'south lunar node' },
}

export const norm = (degrees: number) => ((degrees % 360) + 360) % 360
export const signOf = (longitude: number) => Math.floor(norm(longitude) / 30)
export const nakshatraOf = (longitude: number) => Math.floor((norm(longitude) * 27) / 360)
/** Whole-sign house (1 to 12) of a sign, counted from the rising sign. */
export const houseOf = (sign: number, ascendant: number) => ((sign - ascendant + 12) % 12) + 1
