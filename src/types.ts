export type UserRole = 'CITIZEN' | 'VOLUNTEER' | 'NGO' | 'GOVERNMENT' | 'ADMIN';

export type EmergencyType = 
  | 'FLOOD' 
  | 'EARTHQUAKE' 
  | 'FIRE' 
  | 'CYCLONE' 
  | 'LANDSLIDE' 
  | 'MEDICAL' 
  | 'TRAPPED' 
  | 'BUILDING_COLLAPSE' 
  | 'OTHER';

export type PriorityClassification = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type IncidentStatus = 
  | 'PENDING' 
  | 'TRIAGED' 
  | 'ASSIGNED' 
  | 'IN_PROGRESS' 
  | 'RESOLVED' 
  | 'CANCELLED';

export type VerificationStatus = 'UNVERIFIED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';

export type MissionStatus = 
  | 'ASSIGNED' 
  | 'ACCEPTED' 
  | 'EN_ROUTE' 
  | 'ARRIVED' 
  | 'IN_PROGRESS' 
  | 'COMPLETED' 
  | 'CANCELLED';

export type ShelterStatus = 'OPERATIONAL' | 'NEAR_CAPACITY' | 'FULL' | 'EVACUATING' | 'CLOSED';

export interface GeoLocation {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  location: GeoLocation;
  title?: string;
  badge?: string;
  skills?: string[];
  medicalTrainingLevel?: 'NONE' | 'BASIC_FIRST_AID' | 'PARAMEDIC' | 'DOCTOR' | 'NURSE';
  hasBoat?: boolean;
  has4x4Vehicle?: boolean;
  isAvailable?: boolean;
}

export interface PriorityFactor {
  factor: string;
  points: number;
  explanation: string;
}

export interface AffectedDemographics {
  total: number;
  children: number;
  elderly: number;
  disabled: number;
  pregnant: number;
  injured: number;
}

export interface EnvironmentalHazards {
  waterLevelMeters: number;
  buildingCollapseRisk: boolean;
  fireTrapped: boolean;
}

export interface IncidentRequirements {
  medicalAssistance: boolean;
  boatRequired: boolean;
  foodWaterNeeded: boolean;
  heavyExtrication: boolean;
}

export interface Incident {
  id: string;
  incidentCode: string;
  reporterId: string;
  reporterName: string;
  reporterPhone?: string;
  sourceType: UserRole | 'SYSTEM';
  emergencyType: EmergencyType;
  priorityScore: number; // 0 - 100
  priorityClassification: PriorityClassification;
  priorityFactors: PriorityFactor[];
  status: IncidentStatus;
  verificationStatus: VerificationStatus;
  location: GeoLocation;
  address: string;
  affectedPeople: AffectedDemographics;
  environmentalHazards: EnvironmentalHazards;
  requirements: IncidentRequirements;
  description: string;
  mediaUrl?: string;
  clusterId?: string;
  activeMissionId?: string;
  assignedTeamId?: string;
  assignedTeamName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncidentCluster {
  id: string;
  clusterCode: string;
  centerLocation: GeoLocation;
  incidentIds: string[];
  primaryEmergencyType: EmergencyType;
  aggregatedTrappedSouls: number;
  clusterNotes: string;
  status: 'ACTIVE' | 'ASSIGNED' | 'RESOLVED';
  createdAt: string;
}

export interface RescueTeam {
  id: string;
  name: string;
  teamType: 'NDRF' | 'SDRF' | 'FIRE_RESCUE' | 'PARAMEDIC_EMS' | 'COMMUNITY_VOLUNTEER' | 'SPECIAL_TACTICAL';
  leaderName: string;
  contactNumber: string;
  location: GeoLocation;
  status: 'AVAILABLE' | 'PARTIALLY_AVAILABLE' | 'BUSY' | 'OFF_DUTY';
  capabilities: string[];
  equipment: string[];
  currentCapacity: number;
  activeMissionsCount: number;
  avgSpeedKmph: number;
}

export interface MissionTimelineEvent {
  status: MissionStatus;
  timestamp: string;
  note?: string;
  recordedLocation?: GeoLocation;
}

export interface Mission {
  id: string;
  missionCode: string;
  incidentId: string;
  incidentCode?: string;
  assignedToModel: 'RescueTeam' | 'User';
  assignedTo: string;
  assignedToName: string;
  assignedBy: string;
  status: MissionStatus;
  timeline: MissionTimelineEvent[];
  operationalMetrics: {
    assignedAt: string;
    acceptedAt?: string;
    enRouteAt?: string;
    arrivedAt?: string;
    completedAt?: string;
    totalResponseMinutes?: number;
  };
  fieldNotes: string[];
  rescuedCount: number;
  createdAt: string;
}

export interface ShelterAmenities {
  medicalSupport: boolean;
  potableWaterLitres: number;
  foodPacketsAvailable: number;
  generatorBackup: boolean;
  wheelchairAccessible: boolean;
  sanitationFacilitiesCount: number;
}

export interface Shelter {
  id: string;
  name: string;
  location: GeoLocation;
  address: string;
  totalCapacity: number;
  currentOccupancy: number;
  occupancyPercentage: number;
  status: ShelterStatus;
  amenities: ShelterAmenities;
  contactInCharge: {
    name: string;
    phone: string;
  };
  managedByOrg: string;
  diversionTargetShelterId?: string;
  diversionTargetName?: string;
}

export interface ResourceItem {
  id: string;
  name: string;
  category: 'FOOD' | 'WATER' | 'MEDICINE' | 'AMBULANCE' | 'BOAT' | 'GENERATOR' | 'RESCUE_KIT';
  quantity: number;
  unit: string;
  locationName: string;
  location: GeoLocation;
  managedByOrg: string;
  status: 'AVAILABLE' | 'PARTIALLY_AVAILABLE' | 'BUSY' | 'DEPLETED';
}

export interface ResourceMovement {
  id: string;
  movementCode: string;
  sourceShelterId: string;
  sourceShelterName: string;
  targetShelterId: string;
  targetShelterName: string;
  itemType: string;
  quantity: number;
  unit: string;
  reason: string;
  status: 'PROPOSED' | 'DISPATCHED' | 'RECEIVED' | 'CANCELLED';
  createdAt: string;
}

export interface DisasterZone {
  id: string;
  name: string;
  disasterType: EmergencyType;
  severity: 'EXTREME' | 'SEVERE' | 'MODERATE' | 'LOW';
  polygon: {
    type: 'Polygon';
    coordinates: number[][][]; // [ [ [lng, lat], ... ] ]
  };
  activeEvacuationNotice: boolean;
  riskFactors: string[];
}

export interface BroadcastAlert {
  id: string;
  alertCode: string;
  title: string;
  message: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO';
  targetAudience: 'ALL_CITIZENS' | 'VOLUNTEERS_ONLY' | 'NGOS_ONLY' | 'SPECIFIC_ZONE';
  zoneId?: string;
  issuedByName: string;
  active: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  resourceType: string;
  resourceId?: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
}

export interface DispatchMatchEvaluation {
  candidateId: string;
  candidateName: string;
  type: string;
  rank: number;
  suitabilityScore: number; // 0 - 100
  estimatedMinutesArrival: number;
  distanceKm: number;
  capabilities: string[];
  status: string;
  matchReasons: string[];
}

export interface ZoneDemandProjection {
  zoneId: string;
  zoneName: string;
  predictedFoodPacketsDeficit3h: number;
  predictedPotableWaterLitresDeficit3h: number;
  predictedMedicalUnitsDeficit3h: number;
  shelterSaturationTimeHours: number | null;
  riskTrajectory: 'CRITICAL_SHORTAGE_IMMINENT' | 'HIGH_DEMAND_INCREASING' | 'STABLE';
  mitigationRecommendation: string;
}

export interface HotspotSector {
  hotspotId: string;
  name: string;
  center: [number, number]; // [lng, lat]
  incidentDensity: number;
  criticalDensity: number;
  trappedTotal: number;
  severityIndex: number;
  alertRecommendation: string;
}

export interface CommandSummaryKPIs {
  totalIncidents: number;
  criticalIncidents: number;
  activeMissions: number;
  resolvedIncidents: number;
  totalRescuedSouls: number;
  shelterStats: {
    totalCapacity: number;
    currentOccupancy: number;
    occupancyPercentage: number;
  };
  availableTeams: number;
  totalTeams: number;
  pendingUnservedCount: number;
}
