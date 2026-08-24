import { haversineDistanceKm } from '../../utils/geo.js';

export interface IncidentRecordForClustering {
  id: string;
  incidentCode: string;
  location: { coordinates: [number, number] }; // [lng, lat]
  emergencyType: string;
  description: string;
  createdAt: string | Date;
  clusterId?: string;
}

export class DuplicateDetectionEngine {
  private static MAX_CLUSTER_DISTANCE_KM = 0.35; // 350 meters
  private static TIME_WINDOW_MINUTES = 60; // 1 hour window

  public static calculateTextSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ');
    const s2 = str2.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ');
    const set1 = new Set(s1.filter(w => w.length > 2));
    const set2 = new Set(s2.filter(w => w.length > 2));

    if (set1.size === 0 || set2.size === 0) return 0;
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    return (2 * intersection.size) / (set1.size + set2.size); // Dice coefficient
  }

  public static evaluateDuplication(
    target: IncidentRecordForClustering,
    existingPool: IncidentRecordForClustering[]
  ): {
    isDuplicate: boolean;
    parentIncidentId?: string;
    clusterReason?: string;
    confidence: number;
    distanceMeters?: number;
  } {
    const [targetLng, targetLat] = target.location.coordinates;
    const targetTime = new Date(target.createdAt).getTime();

    for (const item of existingPool) {
      if (item.id === target.id) continue;

      const [itemLng, itemLat] = item.location.coordinates;
      const distanceKm = haversineDistanceKm(targetLat, targetLng, itemLat, itemLng);
      const timeDiffMinutes = Math.abs(targetTime - new Date(item.createdAt).getTime()) / (1000 * 60);

      // Condition: Strict Spatio-temporal coincidence of same emergency type within radius
      if (
        distanceKm <= this.MAX_CLUSTER_DISTANCE_KM &&
        timeDiffMinutes <= this.TIME_WINDOW_MINUTES &&
        item.emergencyType === target.emergencyType
      ) {
        const textSimilarity = this.calculateTextSimilarity(target.description, item.description);
        const spatialProximityWeight = (1 - distanceKm / this.MAX_CLUSTER_DISTANCE_KM) * 0.5;
        const temporalWeight = (1 - timeDiffMinutes / this.TIME_WINDOW_MINUTES) * 0.3;
        const textWeight = textSimilarity * 0.2;
        const confidence = parseFloat((spatialProximityWeight + temporalWeight + textWeight + 0.2).toFixed(2));

        return {
          isDuplicate: true,
          parentIncidentId: item.clusterId || item.id,
          clusterReason: `Co-located within ${Math.round(distanceKm * 1000)}m reported within ${Math.round(timeDiffMinutes)}m window. Automatically grouped into single tactical rescue mission.`,
          confidence: Math.min(confidence, 0.99),
          distanceMeters: Math.round(distanceKm * 1000)
        };
      }
    }

    return {
      isDuplicate: false,
      confidence: 0
    };
  }
}
