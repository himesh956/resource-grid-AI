import { ZoneDemandProjection } from '../../types.js';

export class DemandPredictionEngine {
  public static forecastZoneDepletion(params: {
    zoneId: string;
    zoneName: string;
    activeRefugees: number;
    currentFoodInventory: number;
    currentWaterLiters: number;
    currentMedicalKits: number;
    incomingArrivalRatePerHour: number;
    maxShelterCapacity: number;
    currentShelterOccupancy: number;
  }): ZoneDemandProjection {
    const {
      zoneId,
      zoneName,
      activeRefugees,
      currentFoodInventory,
      currentWaterLiters,
      currentMedicalKits,
      incomingArrivalRatePerHour,
      maxShelterCapacity,
      currentShelterOccupancy
    } = params;

    // Standard Humanitarian Sphere Consumption Formulas (3-hour operational horizon)
    const projectedPeople3h = activeRefugees + incomingArrivalRatePerHour * 3;
    const projectedFoodConsumption3h = Math.round(projectedPeople3h * 0.75);
    const projectedWaterConsumption3h = Math.round(projectedPeople3h * 2.0);
    const projectedMedConsumption3h = Math.round(projectedPeople3h * 0.08);

    const foodDeficit = Math.max(0, projectedFoodConsumption3h - currentFoodInventory);
    const waterDeficit = Math.max(0, projectedWaterConsumption3h - currentWaterLiters);
    const medDeficit = Math.max(0, projectedMedConsumption3h - currentMedicalKits);

    const shelterVacancies = maxShelterCapacity - currentShelterOccupancy;
    let shelterSaturationHours: number | null = null;
    if (incomingArrivalRatePerHour > 0) {
      shelterSaturationHours = parseFloat(
        (shelterVacancies / incomingArrivalRatePerHour).toFixed(1)
      );
      if (shelterSaturationHours < 0) shelterSaturationHours = 0;
    }

    let trajectory: 'CRITICAL_SHORTAGE_IMMINENT' | 'HIGH_DEMAND_INCREASING' | 'STABLE' =
      'STABLE';
    if (
      foodDeficit > 200 ||
      waterDeficit > 500 ||
      (shelterSaturationHours !== null && shelterSaturationHours <= 2.5)
    ) {
      trajectory = 'CRITICAL_SHORTAGE_IMMINENT';
    } else if (
      foodDeficit > 50 ||
      waterDeficit > 100 ||
      (shelterSaturationHours !== null && shelterSaturationHours <= 5)
    ) {
      trajectory = 'HIGH_DEMAND_INCREASING';
    }

    const recommendation =
      trajectory === 'CRITICAL_SHORTAGE_IMMINENT'
        ? `Pre-dispatch supply convoy: +${Math.max(
            foodDeficit,
            350
          )} Meals, +${Math.max(
            waterDeficit,
            900
          )}L Water from Central Depot. Re-route evacuation flow to adjacent uncrowded sectors.`
        : trajectory === 'HIGH_DEMAND_INCREASING'
        ? `Elevated consumption rate. Recommend scheduling secondary replenishment wave within 4 hours.`
        : 'Stock levels sufficient for next 6 operational hours. Maintain routine buffer replenishment.';

    return {
      zoneId,
      zoneName,
      predictedFoodPacketsDeficit3h: foodDeficit,
      predictedPotableWaterLitresDeficit3h: waterDeficit,
      predictedMedicalUnitsDeficit3h: medDeficit,
      shelterSaturationTimeHours: shelterSaturationHours,
      riskTrajectory: trajectory,
      mitigationRecommendation: recommendation
    };
  }
}
