// Makes public/cities.json from GeoNames data (CC BY 4.0). Run again with: npm run cities
import { writeFileSync } from 'node:fs'
import cities from 'all-the-cities'
import timeZoneAt from 'tz-lookup'

const INDIAN_STATES = {
  '01': 'Andaman and Nicobar', '02': 'Andhra Pradesh', '03': 'Assam', '05': 'Chandigarh', '06': 'Dadra and Nagar Haveli', '07': 'Delhi',
  '09': 'Gujarat', 10: 'Haryana', 11: 'Himachal Pradesh', 12: 'Jammu and Kashmir', 13: 'Kerala', 14: 'Lakshadweep', 16: 'Maharashtra',
  17: 'Manipur', 18: 'Meghalaya', 19: 'Karnataka', 20: 'Nagaland', 21: 'Odisha', 22: 'Puducherry', 23: 'Punjab', 24: 'Rajasthan',
  25: 'Tamil Nadu', 26: 'Tripura', 28: 'West Bengal', 29: 'Sikkim', 30: 'Arunachal Pradesh', 31: 'Mizoram', 32: 'Daman and Diu',
  33: 'Goa', 34: 'Bihar', 35: 'Madhya Pradesh', 36: 'Uttar Pradesh', 37: 'Chhattisgarh', 38: 'Jharkhand', 39: 'Uttarakhand', 40: 'Telangana', 41: 'Ladakh',
}
const countries = new Intl.DisplayNames(['en'], { type: 'region' })
const area = (city) => {
  if (city.country === 'IN') return [INDIAN_STATES[city.adminCode], 'India'].filter(Boolean).join(', ')
  return (city.country === 'US' ? `${city.adminCode}, ` : '') + countries.of(city.country)
}

const areas = [], zones = []
const index = (list, value) => (list.includes(value) ? list.indexOf(value) : list.push(value) - 1)
const rows = cities
  .filter((city) => city.population >= 15000 || (city.country === 'IN' && city.population >= 3000))
  .sort((a, b) => b.population - a.population)
  .map((city) => {
    const [longitude, latitude] = city.loc.coordinates
    return [city.name, index(areas, area(city)), +latitude.toFixed(2), +longitude.toFixed(2), index(zones, timeZoneAt(latitude, longitude))]
  })
writeFileSync('public/cities.json', JSON.stringify({ areas, zones, rows }))
console.log(rows.length, 'places')
