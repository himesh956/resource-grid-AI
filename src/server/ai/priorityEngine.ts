import { PriorityClassification, PriorityFactor, EmergencyType } from '../../types.js';

export interface PriorityCalculationInput {
  emergencyType: EmergencyType;
  numPeople: number;
  children: number;
  elderly: number;
  disabled: number;
  pregnant: number;
  injured: number;
  medicalEmergency: boolean;
  waterLevelMeters?: number;
  buildingCollapseRisk?: boolean;
  fireTrapped?: boolean;
  createdAt?: string | Date;
  isInHighRiskZone?: boolean;
}

export interface PriorityEvaluationResult {
  score: number; // 0 to 100
  classification: PriorityClassification;
  breakdown: PriorityFactor[];
  recommendedAction: string;
  deterministicConfidence: number;
}

export class PriorityEngine {
  public static calculatePriority(input: PriorityCalculationInput): PriorityEvaluationResult {
    let score = 0;
    const breakdown: PriorityFactor[] = [];

    // 1. Critical Life Hazard Checks
    if (input.medicalEmergency || input.injured > 0) {
      const medPoints = input.medicalEmergency ? 25 : 15;
      score += medPoints;
      breakdown.push({
        factor: 'Medical Emergency / Active Injuries',
        points: medPoints,
        explanation: `${input.injured} injured casualty(s) reported, urgent trauma triage requirement`
      });
    }

    // 2. High Vulnerability Demographic Scoring (Children, Elderly, Disabled, Pregnant)
    let vulnScore = 0;
    if (input.pregnant > 0) vulnScore += input.pregnant * 12;
    if (input.disabled > 0) vulnScore += input.disabled * 10;
    if (input.children > 0) vulnScore += input.children * 8;
    if (input.elderly > 0) vulnScore += input.elderly * 6;
    vulnScore = Math.min(vulnScore, 30); // Cap vulnerability component at 30
    if (vulnScore > 0) {
      score += vulnScore;
      breakdown.push({
        factor: 'Vulnerable Demographics',
        points: vulnScore,
        explanation: `Includes Pregnant(${input.pregnant}), Disabled(${input.disabled}), Children(${input.children}), Senior Citizens(${input.elderly})`
      });
    }

    // 3. Batch Population Scale (Trapped Souls)
    let populationScore = 0;
    if (input.numPeople >= 20) populationScore = 15;
    else if (input.numPeople >= 10) populationScore = 12;
    else if (input.numPeople >= 4) populationScore = 8;
    else populationScore = 4;
    score += populationScore;
    breakdown.push({
      factor: 'Trapped Population Scale',
      points: populationScore,
      explanation: `${input.numPeople} total souls stranded at location`
    });

    // 4. Physical Threat & Hazard Severity
    if (input.emergencyType === 'FLOOD' && (input.waterLevelMeters || 0) > 1.5) {
      score += 15;
      breakdown.push({
        factor: 'Dangerous Water Inundation',
        points: 15,
        explanation: `Water level measured at ${input.waterLevelMeters}m (exceeds chest/ground floor ceiling level)`
      });
    } else if (
      input.buildingCollapseRisk ||
      input.emergencyType === 'BUILDING_COLLAPSE' ||
      input.emergencyType === 'EARTHQUAKE' ||
      input.emergencyType === 'LANDSLIDE'
    ) {
      score += 15;
      breakdown.push({
        factor: 'Structural Instability / Collapse Hazard',
        points: 15,
        explanation: 'Active building collapse or mudslide trajectory detected'
      });
    } else if (input.fireTrapped || input.emergencyType === 'FIRE') {
      score += 18;
      breakdown.push({
        factor: 'Thermal Conflagration / Smoke Hazard',
        points: 18,
        explanation: 'Rapid flame propagation threat and oxygen starvation risk'
      });
    }

    // 5. Temporal Latency Urgency (Aging of unserved requests)
    if (input.createdAt) {
      const waitMinutes = (Date.now() - new Date(input.createdAt).getTime()) / (1000 * 60);
      if (waitMinutes > 30) {
        const timeDecayPenalty = Math.min(Math.floor(waitMinutes / 15) * 3, 12);
        score += timeDecayPenalty;
        breakdown.push({
          factor: 'Response Delay Penalty',
          points: timeDecayPenalty,
          explanation: `Pending SOS has aged ${Math.floor(waitMinutes)} minutes without unit arrival`
        });
      }
    }

    // 6. Regional Micro-risk Zone Coincidence
    if (input.isInHighRiskZone) {
      score += 8;
      breakdown.push({
        factor: 'Disaster Inundation Zone Intersection',
        points: 8,
        explanation: 'Coordinates intersect active Red-Alert Inundation Sector'
      });
    }

    // Final normalized score between 5 and 100
    const finalScore = Math.min(Math.max(score, 5), 100);

    let classification: PriorityClassification = 'LOW';
    let recommendedAction = 'Standard volunteer support queue';

    if (finalScore >= 80) {
      classification = 'CRITICAL';
      recommendedAction = 'IMMEDIATE NDRF/SDRF tactical team & ALS ambulance dispatch';
    } else if (finalScore >= 60) {
      classification = 'HIGH';
      recommendedAction = 'Priority rescue boat & paramedical volunteer unit mobilization';
    } else if (finalScore >= 35) {
      classification = 'MEDIUM';
      recommendedAction = 'Community volunteer verification & basic provisions dispatch';
    }

    return {
      score: finalScore,
      classification,
      breakdown,
      recommendedAction,
      deterministicConfidence: 0.98
    };
  }
}
