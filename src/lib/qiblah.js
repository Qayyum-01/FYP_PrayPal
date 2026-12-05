export const KAABA = { lat: 21.4225, lng: 39.8262 }

export const CITIES = [
  { id: 'kuala-lumpur', name: 'Kuala Lumpur', lat: 3.139, lng: 101.6869 },
  { id: 'johor-bahru', name: 'Johor Bahru', lat: 1.4927, lng: 103.7414 },
  { id: 'penang', name: 'George Town', lat: 5.4141, lng: 100.3288 },
  { id: 'singapore', name: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { id: 'jakarta', name: 'Jakarta', lat: -6.2088, lng: 106.8456 },
  { id: 'london', name: 'London', lat: 51.5072, lng: -0.1276 },
  { id: 'melbourne', name: 'Melbourne', lat: -37.8136, lng: 144.9631 },
  { id: 'new-york', name: 'New York', lat: 40.7128, lng: -74.006 },
]

const toRadians = (degrees) => (degrees * Math.PI) / 180
const toDegrees = (radians) => (radians * 180) / Math.PI

export function qiblahBearing(lat, lng) {
  const latitude = toRadians(lat)
  const kaabaLatitude = toRadians(KAABA.lat)
  const longitudeDelta = toRadians(KAABA.lng - lng)

  const y = Math.sin(longitudeDelta) * Math.cos(kaabaLatitude)
  const x =
    Math.cos(latitude) * Math.sin(kaabaLatitude) -
    Math.sin(latitude) * Math.cos(kaabaLatitude) * Math.cos(longitudeDelta)

  return (toDegrees(Math.atan2(y, x)) + 360) % 360
}

export function distanceToKaaba(lat, lng) {
  const earthRadiusKm = 6371.0088
  const latitudeDelta = toRadians(KAABA.lat - lat)
  const longitudeDelta = toRadians(KAABA.lng - lng)
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(lat)) * Math.cos(toRadians(KAABA.lat)) * Math.sin(longitudeDelta / 2) ** 2
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(a)))
}
