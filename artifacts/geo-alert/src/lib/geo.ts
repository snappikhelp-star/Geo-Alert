export interface Coordinates {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function distanceBetween(
  currentLatitude: number,
  currentLongitude: number,
  targetLatitude: number,
  targetLongitude: number,
): number {
  const dLat = toRad(targetLatitude - currentLatitude);
  const dLon = toRad(targetLongitude - currentLongitude);
  const lat1 = toRad(currentLatitude);
  const lat2 = toRad(targetLatitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_M * c;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

export function formatCoordinate(value: number): string {
  return value.toFixed(6);
}

export const RADIUS_OPTIONS = [20, 50, 100, 200, 500] as const;
export type RadiusOption = (typeof RADIUS_OPTIONS)[number];
