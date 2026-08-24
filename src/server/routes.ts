import express, { Request, Response } from 'express';
import { store } from './db.js';
import { PriorityEngine } from './ai/priorityEngine.js';
import { DuplicateDetectionEngine } from './ai/duplicateEngine.js';
import { SmartResourceMatcher } from './ai/resourceMatcher.js';
import { DemandPredictionEngine } from './ai/predictionEngine.js';
import { GeminiDisasterAIService } from './ai/geminiService.js';
import { isPointInsidePolygon } from '../utils/geo.js';
import { Incident, Mission, UserRole } from '../types.js';

export const apiRouter = express.Router();
apiRouter.use(express.json());

// Real-time SSE Event Clients Manager
const sseClients: Response[] = [];

export function broadcastSSE(type: string, data: any) {
  const payload = `data: ${JSON.stringify({ type, data, timestamp: new Date().toISOString() })}\n\n`;
  for (let i = sseClients.length - 1; i >= 0; i--) {
    try {
      sseClients[i].write(payload);
    } catch {
      sseClients.splice(i, 1);
    }
  }
}

// 1. SSE Real-Time Stream
apiRouter.get('/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.push(res);
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', data: { clientCount: sseClients.length } })}\n\n`);

  req.on('close', () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) sseClients.splice(idx, 1);
  });
});

// 2. Health & Summary KPIs
apiRouter.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

apiRouter.get('/analytics/kpis', (req: Request, res: Response) => {
  res.json(store.getSummaryKPIs());
});

// 3. User & Auth Simulation
apiRouter.get('/users/current', (req: Request, res: Response) => {
  const role = (req.query.role as UserRole) || 'GOVERNMENT';
  const user = store.users.find(u => u.role === role) || store.users[0];
  res.json(user);
});

apiRouter.get('/users', (req: Request, res: Response) => {
  res.json(store.users);
});

// 4. SOS Ingestion & Instant AI Triage
apiRouter.post('/sos', (req: Request, res: Response) => {
  const {
    reporterName = 'Citizen Reporter',
    reporterPhone = '+91 98000 00000',
    emergencyType = 'FLOOD',
    location = { type: 'Point', coordinates: [80.244, 13.083] },
    address = 'Sector 4, Adyar',
    affectedPeople = { total: 1, children: 0, elderly: 0, disabled: 0, pregnant: 0, injured: 0 },
    environmentalHazards = { waterLevelMeters: 0, buildingCollapseRisk: false, fireTrapped: false },
    requirements = { medicalAssistance: false, boatRequired: false, foodWaterNeeded: true, heavyExtrication: false },
    description = 'Emergency SOS signal recorded.'
  } = req.body;

  // Check polygon containment in red alert inundation zone
  const isInsideHazard = store.disasterZones.some(zone =>
    isPointInsidePolygon(location.coordinates, zone.polygon.coordinates)
  );

  // 1. Calculate Priority using Deterministic Explainable AI Engine
  const priorityResult = PriorityEngine.calculatePriority({
    emergencyType,
    numPeople: affectedPeople.total || 1,
    children: affectedPeople.children || 0,
    elderly: affectedPeople.elderly || 0,
    disabled: affectedPeople.disabled || 0,
    pregnant: affectedPeople.pregnant || 0,
    injured: affectedPeople.injured || 0,
    medicalEmergency: requirements.medicalAssistance || affectedPeople.injured > 0,
    waterLevelMeters: environmentalHazards.waterLevelMeters,
    buildingCollapseRisk: environmentalHazards.buildingCollapseRisk,
    fireTrapped: environmentalHazards.fireTrapped,
    isInHighRiskZone: isInsideHazard
  });

  const newId = `inc-rg-${Math.floor(10000 + Math.random() * 90000)}`;
  const incidentCode = `RG-2026-${Math.floor(10000 + Math.random() * 90000)}`;

  const incidentRecord: Incident = {
    id: newId,
    incidentCode,
    reporterId: req.body.reporterId || 'usr-citizen-1',
    reporterName,
    reporterPhone,
    sourceType: 'CITIZEN',
    emergencyType,
    priorityScore: priorityResult.score,
    priorityClassification: priorityResult.classification,
    priorityFactors: priorityResult.breakdown,
    status: 'PENDING',
    verificationStatus: priorityResult.score >= 80 ? 'VERIFIED' : 'UNDER_REVIEW',
    location,
    address,
    affectedPeople,
    environmentalHazards,
    requirements,
    description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // 2. Check for Spatio-temporal Duplicate Cluster
  const dupResult = DuplicateDetectionEngine.evaluateDuplication(
    {
      id: newId,
      incidentCode,
      location,
      emergencyType,
      description,
      createdAt: incidentRecord.createdAt
    },
    store.incidents.map(i => ({
      id: i.id,
      incidentCode: i.incidentCode,
      location: i.location,
      emergencyType: i.emergencyType,
      description: i.description,
      createdAt: i.createdAt,
      clusterId: i.clusterId
    }))
  );

  if (dupResult.isDuplicate && dupResult.parentIncidentId) {
    incidentRecord.clusterId = dupResult.parentIncidentId;
    store.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actorName: 'AI Cluster Engine',
      actorRole: 'ADMIN',
      action: 'DUPLICATE_CLUSTERED',
      resourceType: 'Incident',
      resourceId: newId,
      details: `${incidentCode} grouped with parent ${dupResult.parentIncidentId} (${dupResult.distanceMeters}m away)`,
      timestamp: new Date().toISOString()
    });
  }

  store.incidents.unshift(incidentRecord);

  // Log Audit trail
  store.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    actorName: reporterName,
    actorRole: 'CITIZEN',
    action: 'SOS_FILED',
    resourceType: 'Incident',
    resourceId: newId,
    details: `Filed SOS: ${incidentCode} | Score: ${priorityResult.score} (${priorityResult.classification}) | ${affectedPeople.total} people stranded`,
    timestamp: new Date().toISOString()
  });

  // Broadcast to all connected clients
  broadcastSSE('INCIDENT_CREATED', { incident: incidentRecord, priority: priorityResult, duplicate: dupResult });

  res.status(201).json({
    success: true,
    incident: incidentRecord,
    priority: priorityResult,
    duplicateInfo: dupResult
  });
});

// 5. Incidents API
apiRouter.get('/incidents', (req: Request, res: Response) => {
  const { status, classification, emergencyType } = req.query;
  let filtered = [...store.incidents];

  if (status) {
    filtered = filtered.filter(i => i.status === status);
  }
  if (classification) {
    filtered = filtered.filter(i => i.priorityClassification === classification);
  }
  if (emergencyType) {
    filtered = filtered.filter(i => i.emergencyType === emergencyType);
  }

  res.json(filtered);
});

apiRouter.get('/incidents/:id', (req: Request, res: Response) => {
  const inc = store.incidents.find(i => i.id === req.params.id || i.incidentCode === req.params.id);
  if (!inc) return res.status(404).json({ error: 'Incident not found' });
  res.json(inc);
});

// 6. Smart Matching for Dispatch
apiRouter.get('/incidents/:id/smart-matches', (req: Request, res: Response) => {
  const inc = store.incidents.find(i => i.id === req.params.id);
  if (!inc) return res.status(404).json({ error: 'Incident not found' });

  const requiredCaps: string[] = [];
  if (inc.requirements.boatRequired || (inc.environmentalHazards?.waterLevelMeters || 0) > 1.0) {
    requiredCaps.push('BOAT_RESCUE');
  }
  if (inc.requirements.medicalAssistance || inc.affectedPeople.injured > 0) {
    requiredCaps.push('MEDICAL_TRAINED');
  }
  if (inc.requirements.heavyExtrication || inc.environmentalHazards?.buildingCollapseRisk) {
    requiredCaps.push('HEAVY_EXTRICATION');
  }

  const matches = SmartResourceMatcher.matchBestResources(
    inc.location.coordinates,
    requiredCaps,
    store.rescueTeams
  );

  res.json({
    incident: inc,
    requiredCapabilities: requiredCaps,
    rankedCandidates: matches
  });
});

// 7. Dispatch Mission
apiRouter.post('/missions/dispatch', (req: Request, res: Response) => {
  const { incidentId, candidateId, assignedBy = 'EOC Commander' } = req.body;

  const inc = store.incidents.find(i => i.id === incidentId);
  const team = store.rescueTeams.find(t => t.id === candidateId);

  if (!inc) return res.status(404).json({ error: 'Incident not found' });
  if (!team) return res.status(404).json({ error: 'Rescue team not found' });

  const missionCode = `MSN-2026-${Math.floor(10000 + Math.random() * 90000)}`;
  const missionId = `msn-rg-${Date.now()}`;

  const mission: Mission = {
    id: missionId,
    missionCode,
    incidentId: inc.id,
    incidentCode: inc.incidentCode,
    assignedToModel: 'RescueTeam',
    assignedTo: team.id,
    assignedToName: team.name,
    assignedBy,
    status: 'ASSIGNED',
    timeline: [
      {
        status: 'ASSIGNED',
        timestamp: new Date().toISOString(),
        note: `Dispatched by EOC Command to ${inc.address}`
      }
    ],
    operationalMetrics: {
      assignedAt: new Date().toISOString()
    },
    fieldNotes: [`Automated dispatch generated. Epicenter: ${inc.address}`],
    rescuedCount: 0,
    createdAt: new Date().toISOString()
  };

  store.missions.unshift(mission);

  // Update incident
  inc.status = 'ASSIGNED';
  inc.activeMissionId = mission.id;
  inc.assignedTeamId = team.id;
  inc.assignedTeamName = team.name;
  inc.updatedAt = new Date().toISOString();

  // Update team load
  team.activeMissionsCount = (team.activeMissionsCount || 0) + 1;
  if (team.status === 'AVAILABLE') {
    team.status = 'PARTIALLY_AVAILABLE';
  }

  // Audit log
  store.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    actorName: assignedBy,
    actorRole: 'GOVERNMENT',
    action: 'MISSION_DISPATCHED',
    resourceType: 'Mission',
    resourceId: mission.id,
    details: `Dispatched ${team.name} to ${inc.incidentCode} (${inc.address})`,
    timestamp: new Date().toISOString()
  });

  broadcastSSE('MISSION_UPDATED', { mission, incident: inc });

  res.status(201).json({ success: true, mission, incident: inc });
});

// 8. Missions API
apiRouter.get('/missions', (req: Request, res: Response) => {
  res.json(store.missions);
});

apiRouter.patch('/missions/:id/status', (req: Request, res: Response) => {
  const { status, note, rescuedCount } = req.body;
  const mission = store.missions.find(m => m.id === req.params.id);
  if (!mission) return res.status(404).json({ error: 'Mission not found' });

  mission.status = status;
  mission.timeline.push({
    status,
    timestamp: new Date().toISOString(),
    note: note || `Status updated to ${status}`
  });

  if (status === 'ACCEPTED') {
    mission.operationalMetrics.acceptedAt = new Date().toISOString();
  } else if (status === 'EN_ROUTE') {
    mission.operationalMetrics.enRouteAt = new Date().toISOString();
  } else if (status === 'ARRIVED') {
    mission.operationalMetrics.arrivedAt = new Date().toISOString();
  } else if (status === 'COMPLETED') {
    mission.operationalMetrics.completedAt = new Date().toISOString();
    if (rescuedCount !== undefined) {
      mission.rescuedCount = rescuedCount;
    }

    // Resolve associated incident
    const inc = store.incidents.find(i => i.id === mission.incidentId);
    if (inc) {
      inc.status = 'RESOLVED';
      inc.updatedAt = new Date().toISOString();
    }

    // Free team load
    const team = store.rescueTeams.find(t => t.id === mission.assignedTo);
    if (team) {
      team.activeMissionsCount = Math.max(0, (team.activeMissionsCount || 1) - 1);
      if (team.activeMissionsCount === 0) {
        team.status = 'AVAILABLE';
      }
    }
  }

  if (note) {
    mission.fieldNotes.push(note);
  }

  store.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    actorName: mission.assignedToName,
    actorRole: 'VOLUNTEER',
    action: `MISSION_${status}`,
    resourceType: 'Mission',
    resourceId: mission.id,
    details: `Mission ${mission.missionCode} updated to ${status}. ${note || ''}`,
    timestamp: new Date().toISOString()
  });

  broadcastSSE('MISSION_UPDATED', { mission });
  res.json({ success: true, mission });
});

// 9. Shelters API with automated capacity diversion
apiRouter.get('/shelters', (req: Request, res: Response) => {
  res.json(store.shelters);
});

apiRouter.post('/shelters/:id/occupancy', (req: Request, res: Response) => {
  const { delta } = req.body;
  const shelter = store.shelters.find(s => s.id === req.params.id);
  if (!shelter) return res.status(404).json({ error: 'Shelter not found' });

  shelter.currentOccupancy = Math.max(0, Math.min(shelter.totalCapacity, shelter.currentOccupancy + Number(delta)));
  shelter.occupancyPercentage = Math.round((shelter.currentOccupancy / shelter.totalCapacity) * 100);

  if (shelter.occupancyPercentage >= 90) {
    shelter.status = 'NEAR_CAPACITY';
  } else if (shelter.occupancyPercentage >= 100) {
    shelter.status = 'FULL';
  } else {
    shelter.status = 'OPERATIONAL';
  }

  broadcastSSE('SHELTER_UPDATED', { shelter });
  res.json({ success: true, shelter });
});

// 10. Inter-camp Resource Movement API
apiRouter.get('/resources', (req: Request, res: Response) => {
  res.json({ inventory: store.resources, movements: store.movements });
});

apiRouter.post('/resources/transfer', (req: Request, res: Response) => {
  const { sourceShelterId, targetShelterId, itemType, quantity, unit = 'units', reason } = req.body;

  const src = store.shelters.find(s => s.id === sourceShelterId);
  const tgt = store.shelters.find(s => s.id === targetShelterId);

  if (!src || !tgt) return res.status(400).json({ error: 'Invalid source or target shelter' });

  const movementId = `mov-${Date.now()}`;
  const movement = {
    id: movementId,
    movementCode: `LOG-MOV-${Math.floor(10000 + Math.random() * 90000)}`,
    sourceShelterId,
    sourceShelterName: src.name,
    targetShelterId,
    targetShelterName: tgt.name,
    itemType,
    quantity: Number(quantity),
    unit,
    reason: reason || 'Urgent demand mitigation buffer replenishment',
    status: 'DISPATCHED' as const,
    createdAt: new Date().toISOString()
  };

  store.movements.unshift(movement);

  store.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    actorName: 'NGO Logistics Lead',
    actorRole: 'NGO',
    action: 'RESOURCE_TRANSFER_DISPATCHED',
    resourceType: 'ResourceMovement',
    resourceId: movementId,
    details: `Transferred ${quantity} ${unit} of ${itemType} from ${src.name} to ${tgt.name}`,
    timestamp: new Date().toISOString()
  });

  broadcastSSE('RESOURCE_MOVEMENT', { movement });
  res.status(201).json({ success: true, movement });
});

// 11. Alerts API
apiRouter.get('/alerts', (req: Request, res: Response) => {
  res.json(store.alerts);
});

apiRouter.post('/alerts', async (req: Request, res: Response) => {
  const { title, message, severity = 'CRITICAL', targetAudience = 'ALL_CITIZENS', zoneId } = req.body;

  const alert = {
    id: `alt-${Date.now()}`,
    alertCode: `ALT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    title,
    message,
    severity,
    targetAudience,
    zoneId,
    issuedByName: 'Disaster Relief EOC Commander',
    active: true,
    createdAt: new Date().toISOString()
  };

  store.alerts.unshift(alert);

  store.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    actorName: 'Disaster Relief EOC Commander',
    actorRole: 'GOVERNMENT',
    action: 'ALERT_BROADCASTED',
    resourceType: 'BroadcastAlert',
    resourceId: alert.id,
    details: `Broadcasted [${severity}]: ${title}`,
    timestamp: new Date().toISOString()
  });

  broadcastSSE('ALERT_BROADCAST', { alert });
  res.status(201).json({ success: true, alert });
});

// 12. Predictive Demand Forecaster & Hotspots
apiRouter.get('/analytics/forecasts', (req: Request, res: Response) => {
  const tagoreForecast = DemandPredictionEngine.forecastZoneDepletion({
    zoneId: 'sh-tagore-camp',
    zoneName: 'Tagore Camp Sector 4',
    activeRefugees: 465,
    currentFoodInventory: 420,
    currentWaterLiters: 1800,
    currentMedicalKits: 45,
    incomingArrivalRatePerHour: 42,
    maxShelterCapacity: 500,
    currentShelterOccupancy: 465
  });

  const annaForecast = DemandPredictionEngine.forecastZoneDepletion({
    zoneId: 'sh-anna-depot',
    zoneName: 'Anna Evacuation Depot',
    activeRefugees: 280,
    currentFoodInventory: 2400,
    currentWaterLiters: 6500,
    currentMedicalKits: 120,
    incomingArrivalRatePerHour: 15,
    maxShelterCapacity: 800,
    currentShelterOccupancy: 280
  });

  const hotspots = [
    {
      hotspotId: 'hotspot-sec4-river',
      name: 'Adyar River View Enclave Sector 4',
      center: [80.244, 13.083] as [number, number],
      incidentDensity: 7,
      criticalDensity: 5,
      trappedTotal: 26,
      severityIndex: 94,
      alertRecommendation: 'Immediate boat deployment corridor'
    },
    {
      hotspotId: 'hotspot-gandhi-ngr',
      name: 'Gandhi Nagar Lowlands',
      center: [80.258, 13.076] as [number, number],
      incidentDensity: 4,
      criticalDensity: 3,
      trappedTotal: 14,
      severityIndex: 82,
      alertRecommendation: 'Structural collapse search and rescue'
    }
  ];

  res.json({
    projections: [tagoreForecast, annaForecast],
    hotspots
  });
});

// 13. Gemini AI Analysis & Sitrep
apiRouter.get('/ai/sitrep', async (req: Request, res: Response) => {
  const criticals = store.incidents.filter(i => i.priorityClassification === 'CRITICAL');
  const summary = store.getSummaryKPIs();

  const sitrep = await GeminiDisasterAIService.generateTacticalBriefing({
    criticalIncidents: criticals,
    shelterOccupancyPct: summary.shelterStats.occupancyPercentage
  });

  res.json(sitrep);
});

apiRouter.post('/ai/draft-alert', async (req: Request, res: Response) => {
  const { hazard = 'Flash Flood', sector = 'Adyar River Sector 4' } = req.body;
  const message = await GeminiDisasterAIService.draftPublicWarningAlert(hazard, sector);
  res.json({ message });
});

// 14. Audit Logs & System Telemetry
apiRouter.get('/audit-logs', (req: Request, res: Response) => {
  res.json(store.auditLogs.slice(0, 50));
});

// 15. Disaster Simulation Triggers & Demo Reset
apiRouter.post('/demo/reset', (req: Request, res: Response) => {
  store.seedDefaults();
  broadcastSSE('DATA_RESET', { message: 'Database reset to canonical Smart India Hackathon 2026 demo scenario' });
  res.json({ success: true, message: 'Reset successfully' });
});

apiRouter.post('/demo/simulate-surge', (req: Request, res: Response) => {
  const surgeTypes = ['FLOOD', 'MEDICAL', 'BUILDING_COLLAPSE'] as const;
  const randomType = surgeTypes[Math.floor(Math.random() * surgeTypes.length)];
  const latOffset = (Math.random() - 0.5) * 0.015;
  const lngOffset = (Math.random() - 0.5) * 0.015;

  const incidentCode = `RG-SIM-${Math.floor(1000 + Math.random() * 9000)}`;
  const newInc: Incident = {
    id: `inc-sim-${Date.now()}`,
    incidentCode,
    reporterId: 'usr-citizen-1',
    reporterName: 'Simulated Distress Beacon',
    reporterPhone: '+91 99999 11111',
    sourceType: 'SYSTEM',
    emergencyType: randomType,
    priorityScore: 89,
    priorityClassification: 'CRITICAL',
    priorityFactors: [
      { factor: 'Rapid Water Rise Detected', points: 25, explanation: 'Automated water level telemetry surge' },
      { factor: 'Vulnerable Population Density', points: 20, explanation: 'Estimated 8 stranded civilians' }
    ],
    status: 'PENDING',
    verificationStatus: 'VERIFIED',
    location: { type: 'Point', coordinates: [80.244 + lngOffset, 13.083 + latOffset] },
    address: `Sector 4 Inundation Corridor Block ${Math.floor(Math.random() * 12 + 1)}`,
    affectedPeople: { total: 8, children: 2, elderly: 2, disabled: 1, pregnant: 0, injured: 1 },
    environmentalHazards: { waterLevelMeters: 2.3, buildingCollapseRisk: false, fireTrapped: false },
    requirements: { medicalAssistance: true, boatRequired: true, foodWaterNeeded: true, heavyExtrication: false },
    description: `[SIMULATION SURGE] Rapid water surge reported. 8 people stranded on roof requiring immediate Zodiac boat extraction!`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.incidents.unshift(newInc);
  store.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    actorName: 'Disaster Simulator',
    actorRole: 'ADMIN',
    action: 'SURGE_SIMULATED',
    resourceType: 'Incident',
    resourceId: newInc.id,
    details: `Simulated surge incident ${newInc.incidentCode} injected into live pipeline`,
    timestamp: new Date().toISOString()
  });

  broadcastSSE('INCIDENT_CREATED', { incident: newInc });
  res.status(201).json({ success: true, incident: newInc });
});
