import { haversineDistanceKm } from '../../utils/geo.js';
import { RescueTeam, DispatchMatchEvaluation } from '../../types.js';

export class SmartResourceMatcher {
  public static matchBestResources(
    incidentLocation: [number, number], // [lng, lat]
    requiredCapabilities: string[],
    candidatePool: RescueTeam[]
  ): DispatchMatchEvaluation[] {
    const [incLng, incLat] = incidentLocation;
    const scoredList: DispatchMatchEvaluation[] = [];

    for (const cand of candidatePool) {
      if (cand.status === 'OFF_DUTY') continue;

      const [candLng, candLat] = cand.location.coordinates;
      const distanceKm = haversineDistanceKm(incLat, incLng, candLat, candLng);
      const matchReasons: string[] = [];

      // 1. Distance & Estimated Transit Time
      const speed = cand.avgSpeedKmph || 30;
      const etaMinutes = Math.max(Math.round((distanceKm / speed) * 60) + 3, 2); // 3 min dispatch staging

      let score = 100;

      // Distance penalty (4.5 points per km)
      const distancePenalty = Math.min(distanceKm * 4.5, 45);
      score -= distancePenalty;
      matchReasons.push(`Located ${distanceKm.toFixed(1)} km from epicenter (ETA ~${etaMinutes} mins)`);

      // 2. Capability Alignment
      const matchedCapabilities = cand.capabilities.filter(cap =>
        requiredCapabilities.includes(cap)
      );
      const capRatio =
        requiredCapabilities.length > 0
          ? matchedCapabilities.length / requiredCapabilities.length
          : 1;
      const capPoints = capRatio * 35;
      score = score * 0.65 + capPoints;

      if (matchedCapabilities.length > 0) {
        matchReasons.push(`Verified capabilities: ${matchedCapabilities.join(', ')}`);
      }

      // 3. Workload Dampening
      if (cand.activeMissionsCount > 0) {
        score -= cand.activeMissionsCount * 14;
        matchReasons.push(`Handling ${cand.activeMissionsCount} active concurrent task(s)`);
      } else {
        matchReasons.push('100% idle and ready for immediate deployment');
      }

      // 4. Availability State Bonus
      if (cand.status === 'AVAILABLE') {
        score += 8;
      }

      const finalScore = Math.max(Math.round(score), 5);

      scoredList.push({
        candidateId: cand.id,
        candidateName: cand.name,
        type: cand.teamType,
        rank: 0,
        suitabilityScore: Math.min(finalScore, 99),
        estimatedMinutesArrival: etaMinutes,
        distanceKm: parseFloat(distanceKm.toFixed(2)),
        capabilities: cand.capabilities,
        status: cand.status,
        matchReasons
      });
    }

    // Rank descending by suitability score
    scoredList.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
    scoredList.forEach((item, index) => {
      item.rank = index + 1;
    });

    return scoredList;
  }
}
