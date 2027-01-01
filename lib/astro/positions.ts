import * as Astronomy from 'astronomy-engine'
import { norm, type Planet } from './zodiac'

const DEG = Math.PI / 180
const BODIES = {
  sun: Astronomy.Body.Sun, mercury: Astronomy.Body.Mercury, venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars, jupiter: Astronomy.Body.Jupiter, saturn: Astronomy.Body.Saturn,
} as const

/** Lahiri ayanamsa: how far the tropical zodiac has drifted from the sidereal one, without nutation. */
export function lahiri(centuries: number) {
  return 23.857092 + (5028.796195 * centuries + 1.1054348 * centuries ** 2) / 3600
}

/** Geocentric sidereal longitudes in degrees. */
export function planetLongitudes(instant: Date): Record<Planet, number> {
  const time = Astronomy.MakeTime(instant)
  const t = time.tt / 36525
  // astronomy-engine measures from the true equinox, so remove nutation as well as the ayanamsa.
  const shift = lahiri(t) + Astronomy.e_tilt(time).dpsi / 3600
  const body = (b: Astronomy.Body) => norm(Astronomy.Ecliptic(Astronomy.GeoVector(b, time, true)).elon - shift)
  const node = norm(125.0445479 - 1934.1362891 * t + 0.0020754 * t ** 2 + t ** 3 / 467441 - lahiri(t))
  return {
    sun: body(BODIES.sun), moon: norm(Astronomy.EclipticGeoMoon(time).lon - shift),
    mars: body(BODIES.mars), mercury: body(BODIES.mercury), jupiter: body(BODIES.jupiter),
    venus: body(BODIES.venus), saturn: body(BODIES.saturn), rahu: node, ketu: norm(node + 180),
  }
}

/** Sidereal longitude of the point rising on the eastern horizon. */
export function ascendantLongitude(instant: Date, latitude: number, longitude: number): number {
  const time = Astronomy.MakeTime(instant)
  const tilt = Astronomy.e_tilt(time)
  const ramc = (Astronomy.SiderealTime(time) * 15 + longitude) * DEG
  const obliquity = tilt.tobl * DEG
  const rising = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(obliquity) + Math.tan(latitude * DEG) * Math.sin(obliquity)))
  return norm(rising / DEG - lahiri(time.tt / 36525) - tilt.dpsi / 3600)
}
