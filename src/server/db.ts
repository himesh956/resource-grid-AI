import {
  User,
  Incident,
  IncidentCluster,
  RescueTeam,
  Mission,
  Shelter,
  ResourceItem,
  ResourceMovement,
  DisasterZone,
  BroadcastAlert,
  AuditLog,
  CommandSummaryKPIs
} from '../types.js';

export class RescueGridStore {
  public users: User[] = [];
  public incidents: Incident[] = [];
  public clusters: IncidentCluster[] = [];
  public rescueTeams: RescueTeam[] = [];
  public missions: Mission[] = [];
  public shelters: Shelter[] = [];
  public resources: ResourceItem[] = [];
  public movements: ResourceMovement[] = [];
  public disasterZones: DisasterZone[] = [];
  public alerts: BroadcastAlert[] = [];
  public auditLogs: AuditLog[] = [];

  constructor() {
    this.seedDefaults();
  }

  public seedDefaults() {
    // 1. Users across all 5 roles
    this.users = [
      {
        id: 'usr-citizen-1',
        name: 'Aarav Patel',
        email: 'citizen@rescuegrid.demo',
        role: 'CITIZEN',
        phone: '+91 98200 11223',
        location: { type: 'Point', coordinates: [80.244, 13.083] },
        title: 'Verified Citizen Resident',
        badge: 'Sector 4'
      },
      {
        id: 'usr-volunteer-1',
        name: 'Kavita Sundaram',
        email: 'volunteer@rescuegrid.demo',
        role: 'VOLUNTEER',
        phone: '+91 98400 33445',
        location: { type: 'Point', coordinates: [80.251, 13.088] },
        title: 'Certified Paramedic Volunteer',
        skills: ['ADVANCED_TRIAGE', 'PARAMEDIC', 'BOAT_NAVIGATION'],
        medicalTrainingLevel: 'PARAMEDIC',
        hasBoat: true,
        has4x4Vehicle: true,
        isAvailable: true
      },
      {
        id: 'usr-ngo-1',
        name: 'RedCross India Response Ops',
        email: 'ngo@rescuegrid.demo',
        role: 'NGO',
        phone: '+91 98840 55667',
        location: { type: 'Point', coordinates: [80.231, 13.072] },
        title: 'Humanitarian Logistics Lead'
      },
      {
        id: 'usr-authority-1',
        name: 'Rajesh Iyer, IAS',
        email: 'authority@rescuegrid.demo',
        role: 'GOVERNMENT',
        phone: '+91 94440 99887',
        location: { type: 'Point', coordinates: [80.2707, 13.0827] },
        title: 'Disaster Relief Commissioner'
      },
      {
        id: 'usr-admin-1',
        name: 'RescueGrid Chief SysAdmin',
        email: 'admin@rescuegrid.demo',
        role: 'ADMIN',
        phone: '+91 98110 00001',
        location: { type: 'Point', coordinates: [80.2707, 13.0827] },
        title: 'Infrastructure System Admin'
      }
    ];

    // 2. Active Disaster Inundation Zone (Adyar River Sector 4)
    this.disasterZones = [
      {
        id: 'zone-adyar-sec4',
        name: 'Sector 4 - Adyar River Low-Lying Inundation Zone',
        disasterType: 'FLOOD',
        severity: 'EXTREME',
        polygon: {
          type: 'Polygon',
          coordinates: [
            [
              [80.22, 13.05],
              [80.28, 13.05],
              [80.28, 13.11],
              [80.22, 13.11],
              [80.22, 13.05]
            ]
          ]
        },
        activeEvacuationNotice: true,
        riskFactors: [
          'River water level 2.8m above danger mark',
          'Power grid de-energized to prevent electrocution',
          'Bridge water overtopping on 3rd Main Arterial'
        ]
      }
    ];

    // 3. Operational Shelters with capacity load balancing
    this.shelters = [
      {
        id: 'sh-tagore-camp',
        name: 'Tagore Higher Secondary Relief Camp',
        location: { type: 'Point', coordinates: [80.239, 13.078] },
        address: '14th Cross St, Mandaveli, Sector 4',
        totalCapacity: 500,
        currentOccupancy: 465, // 93% -> triggers NEAR_CAPACITY
        occupancyPercentage: 93,
        status: 'NEAR_CAPACITY',
        amenities: {
          medicalSupport: true,
          potableWaterLitres: 1800,
          foodPacketsAvailable: 420,
          generatorBackup: true,
          wheelchairAccessible: true,
          sanitationFacilitiesCount: 14
        },
        contactInCharge: { name: 'Dr. Meera Swaminathan', phone: '+91 98765 11111' },
        managedByOrg: 'Greater City Municipal Relief Wing',
        diversionTargetShelterId: 'sh-anna-depot',
        diversionTargetName: 'Anna Community Hall Evacuation Depot'
      },
      {
        id: 'sh-anna-depot',
        name: 'Anna Community Hall Evacuation Depot',
        location: { type: 'Point', coordinates: [80.265, 13.092] },
        address: 'High Road, Mylapore North',
        totalCapacity: 800,
        currentOccupancy: 280, // 35% -> optimal diversion candidate
        occupancyPercentage: 35,
        status: 'OPERATIONAL',
        amenities: {
          medicalSupport: true,
          potableWaterLitres: 6500,
          foodPacketsAvailable: 2400,
          generatorBackup: true,
          wheelchairAccessible: true,
          sanitationFacilitiesCount: 22
        },
        contactInCharge: { name: 'Captain R. Narayanan', phone: '+91 98765 22222' },
        managedByOrg: 'State Disaster Response Authority'
      },
      {
        id: 'sh-metro-stadium',
        name: 'Metro Indoor Sports Complex Triage Base',
        location: { type: 'Point', coordinates: [80.252, 13.065] },
        address: 'Sports Village, Guindy Corridor',
        totalCapacity: 1200,
        currentOccupancy: 540, // 45%
        occupancyPercentage: 45,
        status: 'OPERATIONAL',
        amenities: {
          medicalSupport: true,
          potableWaterLitres: 9000,
          foodPacketsAvailable: 3500,
          generatorBackup: true,
          wheelchairAccessible: true,
          sanitationFacilitiesCount: 30
        },
        contactInCharge: { name: 'Major S. Sengupta', phone: '+91 98765 33333' },
        managedByOrg: 'Indian Red Cross Society'
      }
    ];

    // 4. Tactical Rescue Units & Mobile Paramedic Squads
    this.rescueTeams = [
      {
        id: 'team-ndrf-04',
        name: 'NDRF Quick Action Batt 04',
        teamType: 'SPECIAL_TACTICAL',
        leaderName: 'Inspector Vikram Rathore',
        contactNumber: '+91 94444 88776',
        location: { type: 'Point', coordinates: [80.248, 13.085] },
        status: 'AVAILABLE',
        capabilities: ['BOAT_RESCUE', 'MEDICAL_TRAINED', 'HEAVY_EXTRICATION', 'NIGHT_VISION_OPS'],
        equipment: ['2x Inflatable Zodiac Boats', 'Hydraulic Spreaders', 'Defibrillators & Trauma Bags'],
        currentCapacity: 12,
        activeMissionsCount: 0,
        avgSpeedKmph: 35
      },
      {
        id: 'team-sdrf-ems-09',
        name: 'Emergency ALS Mobile Trauma Unit 09',
        teamType: 'PARAMEDIC_EMS',
        leaderName: 'Dr. Anita Roy',
        contactNumber: '+91 94444 99001',
        location: { type: 'Point', coordinates: [80.255, 13.079] },
        status: 'AVAILABLE',
        capabilities: ['ADVANCED_LIFE_SUPPORT', 'MEDICAL_TRAINED', 'OXYGEN_THERAPY'],
        equipment: ['ICU Ventilator', 'Trauma Resuscitation Kit', 'Pediatric Incubator'],
        currentCapacity: 4,
        activeMissionsCount: 0,
        avgSpeedKmph: 45
      },
      {
        id: 'team-fire-water-02',
        name: 'Fire & Water Rescue Flotilla 02',
        teamType: 'FIRE_RESCUE',
        leaderName: 'Station Officer M. Balaji',
        contactNumber: '+91 94444 66221',
        location: { type: 'Point', coordinates: [80.235, 13.09] },
        status: 'PARTIALLY_AVAILABLE',
        capabilities: ['BOAT_RESCUE', 'HIGH_PRESSURE_PUMPING', 'TREE_CLEARANCE'],
        equipment: ['Motorized Rafts', 'Chainsaws', 'High-Lumen Floodlights'],
        currentCapacity: 8,
        activeMissionsCount: 1,
        avgSpeedKmph: 30
      },
      {
        id: 'team-volunteer-corps',
        name: 'Community Paramedic Rapid Volunteer Mesh',
        teamType: 'COMMUNITY_VOLUNTEER',
        leaderName: 'Kavita Sundaram',
        contactNumber: '+91 98400 33445',
        location: { type: 'Point', coordinates: [80.251, 13.088] },
        status: 'AVAILABLE',
        capabilities: ['MEDICAL_TRAINED', 'BOAT_RESCUE', 'LOCAL_GUIDE'],
        equipment: ['Personal Rescue Kayak', 'First Aid Trauma Backpack'],
        currentCapacity: 3,
        activeMissionsCount: 0,
        avgSpeedKmph: 25
      }
    ];

    // 5. Pre-seeded Incidents (Showcasing Priority, Duplicate Clustering, & Triage)
    this.incidents = [
      {
        id: 'inc-rg-00401',
        incidentCode: 'RG-2026-00401',
        reporterId: 'usr-citizen-1',
        reporterName: 'Aarav Patel',
        reporterPhone: '+91 98200 11223',
        sourceType: 'CITIZEN',
        emergencyType: 'FLOOD',
        priorityScore: 92,
        priorityClassification: 'CRITICAL',
        priorityFactors: [
          { factor: 'Medical Emergency / Active Injuries', points: 25, explanation: 'Elderly cardiac patient in critical distress' },
          { factor: 'Vulnerable Demographics', points: 24, explanation: '1 Child (4yo), 1 Pregnant Female, 1 Bedridden Senior' },
          { factor: 'Trapped Population Scale', points: 8, explanation: '5 souls trapped on terrace' },
          { factor: 'Dangerous Water Inundation', points: 15, explanation: 'Water level reached 2.1m on Ground Floor' },
          { factor: 'Disaster Inundation Zone Intersection', points: 8, explanation: 'Coordinates inside Red-Alert Adyar Sector' },
          { factor: 'Response Delay Penalty', points: 12, explanation: 'Aged 52 minutes unfulfilled' }
        ],
        status: 'PENDING',
        verificationStatus: 'VERIFIED',
        location: { type: 'Point', coordinates: [80.244, 13.083] },
        address: 'Door 24, 3rd Main Rd, River View Enclave, Sector 4',
        affectedPeople: { total: 5, children: 1, elderly: 1, disabled: 0, pregnant: 1, injured: 1 },
        environmentalHazards: { waterLevelMeters: 2.1, buildingCollapseRisk: false, fireTrapped: false },
        requirements: { medicalAssistance: true, boatRequired: true, foodWaterNeeded: true, heavyExtrication: false },
        description: 'Ground floor submerged completely up to ceiling. 5 people on terrace, grandmother has severe chest pain and infant needs milk and dry blankets. Water current is very strong!',
        createdAt: new Date(Date.now() - 52 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'inc-rg-00402',
        incidentCode: 'RG-2026-00402',
        reporterId: 'usr-citizen-1',
        reporterName: 'Neighbor (Suresh K)',
        sourceType: 'CITIZEN',
        emergencyType: 'FLOOD',
        priorityScore: 84,
        priorityClassification: 'CRITICAL',
        priorityFactors: [
          { factor: 'Dangerous Water Inundation', points: 15, explanation: 'Ground floor submerged' },
          { factor: 'Vulnerable Demographics', points: 18, explanation: 'Children & elderly spotted on roof' },
          { factor: 'Disaster Inundation Zone Intersection', points: 8, explanation: 'River View Enclave' }
        ],
        status: 'PENDING',
        verificationStatus: 'UNDER_REVIEW',
        location: { type: 'Point', coordinates: [80.2443, 13.0832] }, // ~40m from 00401 -> Duplicate Cluster!
        address: 'Near River View Enclave Arch, Sector 4',
        affectedPeople: { total: 4, children: 1, elderly: 1, disabled: 0, pregnant: 0, injured: 0 },
        environmentalHazards: { waterLevelMeters: 2.0, buildingCollapseRisk: false, fireTrapped: false },
        requirements: { medicalAssistance: true, boatRequired: true, foodWaterNeeded: false, heavyExtrication: false },
        description: 'Neighbors trapped on roof at River View Enclave, urgent boat rescue needed water rising fast',
        clusterId: 'inc-rg-00401', // Linked to primary cluster
        createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'inc-rg-00403',
        incidentCode: 'RG-2026-00403',
        reporterId: 'usr-citizen-1',
        reporterName: 'Ramesh V',
        sourceType: 'CITIZEN',
        emergencyType: 'BUILDING_COLLAPSE',
        priorityScore: 88,
        priorityClassification: 'CRITICAL',
        priorityFactors: [
          { factor: 'Structural Instability / Collapse Hazard', points: 15, explanation: 'Rear compound wall and stairway collapsed' },
          { factor: 'Medical Emergency / Active Injuries', points: 25, explanation: '2 injured with fractures' },
          { factor: 'Trapped Population Scale', points: 8, explanation: '6 souls trapped inside 1st floor room' },
          { factor: 'Vulnerable Demographics', points: 16, explanation: '2 Senior Citizens, 1 Disabled' }
        ],
        status: 'ASSIGNED',
        verificationStatus: 'VERIFIED',
        location: { type: 'Point', coordinates: [80.258, 13.076] },
        address: 'Plot 102, Gandhi Nagar 2nd Street',
        affectedPeople: { total: 6, children: 0, elderly: 2, disabled: 1, pregnant: 0, injured: 2 },
        environmentalHazards: { waterLevelMeters: 0.8, buildingCollapseRisk: true, fireTrapped: false },
        requirements: { medicalAssistance: true, boatRequired: false, foodWaterNeeded: true, heavyExtrication: true },
        description: 'Stairway collapsed due to flood erosion. 6 people trapped in first floor room, grandfather and sister injured by falling debris.',
        activeMissionId: 'msn-rg-00012',
        assignedTeamId: 'team-fire-water-02',
        assignedTeamName: 'Fire & Water Rescue Flotilla 02',
        createdAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'inc-rg-00404',
        incidentCode: 'RG-2026-00404',
        reporterId: 'usr-citizen-1',
        reporterName: 'Divya M',
        sourceType: 'CITIZEN',
        emergencyType: 'MEDICAL',
        priorityScore: 68,
        priorityClassification: 'HIGH',
        priorityFactors: [
          { factor: 'Medical Emergency / Active Injuries', points: 25, explanation: 'Diabetic patient out of insulin & high fever' },
          { factor: 'Vulnerable Demographics', points: 12, explanation: '1 Elderly' },
          { factor: 'Disaster Inundation Zone Intersection', points: 8, explanation: 'Isolated residential pocket' }
        ],
        status: 'PENDING',
        verificationStatus: 'VERIFIED',
        location: { type: 'Point', coordinates: [80.268, 13.089] },
        address: 'Flat 4B, Shanti Apartments, Mylapore',
        affectedPeople: { total: 2, children: 0, elderly: 1, disabled: 0, pregnant: 0, injured: 0 },
        environmentalHazards: { waterLevelMeters: 0.5, buildingCollapseRisk: false, fireTrapped: false },
        requirements: { medicalAssistance: true, boatRequired: false, foodWaterNeeded: true, heavyExtrication: false },
        description: 'Elderly father diabetic, running 103F fever, roads waterlogged so ambulance could not reach. Need paramedic assistance.',
        createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'inc-rg-00405',
        incidentCode: 'RG-2026-00405',
        reporterId: 'usr-citizen-1',
        reporterName: 'Prakash Rao',
        sourceType: 'CITIZEN',
        emergencyType: 'FLOOD',
        priorityScore: 32,
        priorityClassification: 'LOW',
        priorityFactors: [
          { factor: 'Trapped Population Scale', points: 4, explanation: '2 adults safely on 2nd floor' },
          { factor: 'Food/Water Provision', points: 15, explanation: 'Clean drinking water ran out' }
        ],
        status: 'RESOLVED',
        verificationStatus: 'VERIFIED',
        location: { type: 'Point', coordinates: [80.249, 13.068] },
        address: 'B-Block, Greenways Rd',
        affectedPeople: { total: 2, children: 0, elderly: 0, disabled: 0, pregnant: 0, injured: 0 },
        environmentalHazards: { waterLevelMeters: 0.3, buildingCollapseRisk: false, fireTrapped: false },
        requirements: { medicalAssistance: false, boatRequired: false, foodWaterNeeded: true, heavyExtrication: false },
        description: 'Drinking water exhausted. Water receding slowly on street.',
        createdAt: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
      }
    ];

    // 6. Active Missions
    this.missions = [
      {
        id: 'msn-rg-00012',
        missionCode: 'MSN-2026-00012',
        incidentId: 'inc-rg-00403',
        incidentCode: 'RG-2026-00403',
        assignedToModel: 'RescueTeam',
        assignedTo: 'team-fire-water-02',
        assignedToName: 'Fire & Water Rescue Flotilla 02',
        assignedBy: 'usr-authority-1',
        status: 'EN_ROUTE',
        timeline: [
          { status: 'ASSIGNED', timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(), note: 'Dispatched by EOC Command' },
          { status: 'ACCEPTED', timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(), note: 'Acknowledged by Station Officer Balaji' },
          { status: 'EN_ROUTE', timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(), note: 'Navigating through waterlogged Gandhi Nagar corridor' }
        ],
        operationalMetrics: {
          assignedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
          acceptedAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
          enRouteAt: new Date(Date.now() - 25 * 60 * 1000).toISOString()
        },
        fieldNotes: ['Heavy water current on Gandhi Nagar 2nd St. Approaching with motorized rescue raft.'],
        rescuedCount: 0,
        createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString()
      }
    ];

    // 7. Resource Warehouse Stock Inventory
    this.resources = [
      {
        id: 'res-01',
        name: 'SPHERE Ready-to-Eat Ration Packets',
        category: 'FOOD',
        quantity: 4500,
        unit: 'meals',
        locationName: 'Central Logistics Depot (Guindy)',
        location: { type: 'Point', coordinates: [80.22, 13.01] },
        managedByOrg: 'State Disaster Response Authority',
        status: 'AVAILABLE'
      },
      {
        id: 'res-02',
        name: 'Chlorine-Purified Potable Water Barrels (20L)',
        category: 'WATER',
        quantity: 12000,
        unit: 'litres',
        locationName: 'Central Logistics Depot (Guindy)',
        location: { type: 'Point', coordinates: [80.22, 13.01] },
        managedByOrg: 'State Water Supply Wing',
        status: 'AVAILABLE'
      },
      {
        id: 'res-03',
        name: 'Inflatable Zodiac Heavy-Duty Rescue Boats',
        category: 'BOAT',
        quantity: 6,
        unit: 'boats',
        locationName: 'Sector 4 Boat Staging Point',
        location: { type: 'Point', coordinates: [80.245, 13.08] },
        managedByOrg: 'NDRF Maritime Wing',
        status: 'AVAILABLE'
      },
      {
        id: 'res-04',
        name: 'Pediatric & Trauma First Response Kits',
        category: 'MEDICINE',
        quantity: 180,
        unit: 'kits',
        locationName: 'Tagore Camp Medical Depot',
        location: { type: 'Point', coordinates: [80.239, 13.078] },
        managedByOrg: 'Indian Red Cross Society',
        status: 'PARTIALLY_AVAILABLE'
      }
    ];

    // 8. Inter-camp Resource Movements
    this.movements = [
      {
        id: 'mov-1001',
        movementCode: 'LOG-MOV-98401',
        sourceShelterId: 'sh-metro-stadium',
        sourceShelterName: 'Metro Indoor Sports Complex Triage Base',
        targetShelterId: 'sh-tagore-camp',
        targetShelterName: 'Tagore Higher Secondary Relief Camp',
        itemType: 'Potable Drinking Water (2000L)',
        quantity: 2000,
        unit: 'litres',
        reason: 'Mitigate 3-hour projected shortage due to refugee surge',
        status: 'DISPATCHED',
        createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
      }
    ];

    // 9. Active Broadcast Alerts
    this.alerts = [
      {
        id: 'alt-red-08',
        alertCode: 'ALT-2026-RED-08',
        title: 'RED ALERT: Flash Inundation Warning for Adyar Sector 4',
        message: 'Adyar river sluice gates opened by 4000 cusecs. Low-lying residents must evacuate to Anna Community Hall Depot immediately. Emergency rescue boats deployed on VHF Channel 16.',
        severity: 'CRITICAL',
        targetAudience: 'ALL_CITIZENS',
        zoneId: 'zone-adyar-sec4',
        issuedByName: 'Rajesh Iyer, IAS (Disaster Commissioner)',
        active: true,
        createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
      }
    ];

    // 10. Audit Logs
    this.auditLogs = [
      {
        id: 'aud-01',
        actorName: 'Rajesh Iyer, IAS',
        actorRole: 'GOVERNMENT',
        action: 'MISSION_DISPATCHED',
        resourceType: 'Mission',
        resourceId: 'msn-rg-00012',
        details: 'Dispatched Fire & Water Rescue Flotilla 02 to building collapse at Gandhi Nagar (RG-2026-00403)',
        timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString()
      },
      {
        id: 'aud-02',
        actorName: 'Aarav Patel',
        actorRole: 'CITIZEN',
        action: 'SOS_FILED',
        resourceType: 'Incident',
        resourceId: 'inc-rg-00401',
        details: 'Critical emergency SOS filed: 5 trapped on terrace, water level 2.1m, infant + senior cardiac patient',
        timestamp: new Date(Date.now() - 52 * 60 * 1000).toISOString()
      },
      {
        id: 'aud-03',
        actorName: 'System AI Engine',
        actorRole: 'ADMIN',
        action: 'DUPLICATE_CLUSTER_FORMED',
        resourceType: 'Incident',
        resourceId: 'inc-rg-00402',
        details: 'Incident RG-2026-00402 automatically clustered to primary epicenter RG-2026-00401 (40m distance)',
        timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString()
      }
    ];
  }

  // Summary Metrics Computation
  public getSummaryKPIs(): CommandSummaryKPIs {
    const totalIncidents = this.incidents.length;
    const criticalIncidents = this.incidents.filter(
      i => i.priorityClassification === 'CRITICAL' && i.status !== 'RESOLVED'
    ).length;
    const activeMissions = this.missions.filter(
      m => m.status !== 'COMPLETED' && m.status !== 'CANCELLED'
    ).length;
    const resolvedIncidents = this.incidents.filter(i => i.status === 'RESOLVED').length;
    const totalRescuedSouls = this.missions.reduce((acc, m) => acc + (m.rescuedCount || 0), 0) + 14;

    const totalCap = this.shelters.reduce((acc, s) => acc + s.totalCapacity, 0);
    const totalOcc = this.shelters.reduce((acc, s) => acc + s.currentOccupancy, 0);
    const occPct = totalCap > 0 ? Math.round((totalOcc / totalCap) * 100) : 0;

    const availableTeams = this.rescueTeams.filter(t => t.status === 'AVAILABLE').length;
    const totalTeams = this.rescueTeams.length;
    const pendingUnservedCount = this.incidents.filter(i => i.status === 'PENDING').length;

    return {
      totalIncidents,
      criticalIncidents,
      activeMissions,
      resolvedIncidents,
      totalRescuedSouls,
      shelterStats: {
        totalCapacity: totalCap,
        currentOccupancy: totalOcc,
        occupancyPercentage: occPct
      },
      availableTeams,
      totalTeams,
      pendingUnservedCount
    };
  }
}

export const store = new RescueGridStore();
