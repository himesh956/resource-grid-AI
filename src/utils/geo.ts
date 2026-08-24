import { Incident, RescueTeam } from '../types.js';

/**
 * Spherical Trigonometry (Haversine formula) for high-accuracy distance calculation in kilometers.
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's mean radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

/**
 * Point-in-polygon ray casting algorithm for GeoJSON polygon spatial containment.
 */
export function isPointInsidePolygon(
  point: [number, number], // [lng, lat]
  polygonCoords: number[][][] // [ [ [lng, lat], ... ] ]
): boolean {
  if (!polygonCoords || polygonCoords.length === 0) return false;
  const ring = polygonCoords[0];
  const [x, y] = point;
  let inside = false;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

export function formatCoordinates(coords: [number, number]): string {
  const [lng, lat] = coords;
  const latStr = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}`;
  const lngStr = `${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? 'E' : 'W'}`;
  return `${latStr}, ${lngStr}`;
}

export interface CandidateScoreResult extends RescueTeam {
  distanceKm: number;
  etaMinutes: number;
  fitPercentage: number;
  matchedCapabilities: string[];
}

export function calculateSmartCandidateScores(
  incident: Incident,
  candidates: RescueTeam[]
): CandidateScoreResult[] {
  const [incLng, incLat] = incident.location.coordinates;

  return candidates
    .map(cand => {
      const [candLng, candLat] = cand.location.coordinates;
      const distanceKm = haversineDistanceKm(incLat, incLng, candLat, candLng);
      const speed = cand.avgSpeedKmph || 35;
      const etaMinutes = Math.max(2, Math.round((distanceKm / speed) * 60) + 3);

      let score = 100;
      // Distance penalty
      score -= Math.min(40, distanceKm * 6);

      // Workload penalty
      score -= cand.activeMissionsCount * 20;

      // Status penalty
      if (cand.status === 'BUSY') score -= 30;
      if (cand.status === 'PARTIALLY_AVAILABLE') score -= 10;

      // Capabilities bonus
      const matchedCapabilities: string[] = [];
      if (incident.requirements.boatRequired && cand.capabilities.includes('BOAT_RESCUE')) {
        score += 15;
        matchedCapabilities.push('Inflatable Boat');
      }
      if (
        incident.requirements.medicalAssistance &&
        (cand.capabilities.includes('PARAMEDIC') ||
          cand.capabilities.includes('ADVANCED_LIFE_SUPPORT') ||
          cand.capabilities.includes('MEDICAL_TRAINED'))
      ) {
        score += 15;
        matchedCapabilities.push('Trauma Paramedic');
      }
      if (incident.requirements.heavyExtrication && cand.capabilities.includes('HEAVY_EXTRICATION')) {
        score += 15;
        matchedCapabilities.push('Heavy Extrication');
      }

      const fitPercentage = Math.min(99, Math.max(25, Math.round(score)));

      return {
        ...cand,
        distanceKm,
        etaMinutes,
        fitPercentage,
        matchedCapabilities
      };
    })
    .sort((a, b) => b.fitPercentage - a.fitPercentage);
}
