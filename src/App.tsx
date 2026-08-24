import React, { useState, useEffect, useCallback } from 'react';
import {
  UserRole,
  User,
  Incident,
  Shelter,
  RescueTeam,
  Mission,
  ResourceItem,
  ResourceMovement,
  DisasterZone,
  BroadcastAlert,
  AuditLog,
  CommandSummaryKPIs,
  ZoneDemandProjection
} from './types.js';
import { Navbar } from './components/common/Navbar.js';
import { CitizenDashboard } from './components/citizen/CitizenDashboard.js';
import { VolunteerDashboard } from './components/volunteer/VolunteerDashboard.js';
import { NGODashboard } from './components/ngo/NGODashboard.js';
import { EOCCommandCenter } from './components/authority/EOCCommandCenter.js';
import { AdminDashboard } from './components/admin/AdminDashboard.js';
import { BroadcastAlertModal } from './components/authority/BroadcastAlertModal.js';
import { soundAlertManager } from './utils/soundAlert.js';

export function App() {
  // Global State
  const [currentRole, setCurrentRole] = useState<UserRole>('GOVERNMENT');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);

  // Entities
  const [kpis, setKpis] = useState<CommandSummaryKPIs>({
    totalIncidents: 5,
    criticalIncidents: 3,
    activeMissions: 1,
    resolvedIncidents: 1,
    totalRescuedSouls: 14,
    shelterStats: { totalCapacity: 2500, currentOccupancy: 1285, occupancyPercentage: 51 },
    availableTeams: 3,
    totalTeams: 4,
    pendingUnservedCount: 3
  });
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [rescueTeams, setRescueTeams] = useState<RescueTeam[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [movements, setMovements] = useState<ResourceMovement[]>([]);
  const [disasterZones, setDisasterZones] = useState<DisasterZone[]>([]);
  const [alerts, setAlerts] = useState<BroadcastAlert[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [projections, setProjections] = useState<ZoneDemandProjection[]>([]);
  const [sitrep, setSitrep] = useState<{
    briefing: string;
    keyDirectives: string[];
    isAiGenerated: boolean;
  } | null>(null);

  // Modals
  const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);

  // Fetch all live data
  const fetchData = useCallback(async () => {
    try {
      const [
        kpisRes,
        incRes,
        sheltersRes,
        missionsRes,
        alertsRes,
        resRes,
        forecastRes,
        auditRes,
        userRes,
        sitrepRes
      ] = await Promise.all([
        fetch('/api/analytics/kpis').then(r => r.json()),
        fetch('/api/incidents').then(r => r.json()),
        fetch('/api/shelters').then(r => r.json()),
        fetch('/api/missions').then(r => r.json()),
        fetch('/api/alerts').then(r => r.json()),
        fetch('/api/resources').then(r => r.json()),
        fetch('/api/analytics/forecasts').then(r => r.json()),
        fetch('/api/audit-logs').then(r => r.json()),
        fetch(`/api/users/current?role=${currentRole}`).then(r => r.json()),
        fetch('/api/ai/sitrep').then(r => r.json()).catch(() => null)
      ]);

      if (kpisRes) setKpis(kpisRes);
      if (Array.isArray(incRes)) setIncidents(incRes);
      if (Array.isArray(sheltersRes)) setShelters(sheltersRes);
      if (Array.isArray(missionsRes)) setMissions(missionsRes);
      if (Array.isArray(alertsRes)) setAlerts(alertsRes);
      if (resRes?.inventory) setResources(resRes.inventory);
      if (resRes?.movements) setMovements(resRes.movements);
      if (forecastRes?.projections) setProjections(forecastRes.projections);
      if (Array.isArray(auditRes)) setAuditLogs(auditRes);
      if (userRes) setCurrentUser(userRes);
      if (sitrepRes) setSitrep(sitrepRes);
    } catch (err) {
      console.warn('Data sync cycle encountered an error:', err);
    }
  }, [currentRole]);

  // Initial Load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-Time Server-Sent Events (SSE) Mesh Connection
  useEffect(() => {
    const eventSource = new EventSource('/api/events');

    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.onmessage = (e) => {
      try {
        const payload = JSON.parse(e.data);
        if (payload.type === 'INCIDENT_CREATED') {
          if (payload.data?.incident?.priorityClassification === 'CRITICAL') {
            soundAlertManager.playCriticalAlarm();
          }
          fetchData();
        } else if (payload.type === 'MISSION_UPDATED') {
          soundAlertManager.playDispatchChime();
          fetchData();
        } else if (payload.type === 'ALERT_BROADCAST') {
          soundAlertManager.playCriticalAlarm();
          fetchData();
        } else if (payload.type === 'DATA_RESET' || payload.type === 'RESOURCE_MOVEMENT') {
          fetchData();
        }
      } catch {
        // Ignored
      }
    };

    eventSource.onerror = () => {
      setIsConnected(false);
    };

    return () => {
      eventSource.close();
    };
  }, [fetchData]);

  // SOS Submission Handler
  const handleSubmitSOS = async (payload: any) => {
    const res = await fetch('/api/sos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to submit SOS');
    const data = await res.json();
    fetchData();
    return data;
  };

  // Dispatch Mission Handler
  const handleDispatchMission = async (incidentId: string, candidateId: string) => {
    const res = await fetch('/api/missions/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ incidentId, candidateId, assignedBy: 'Command Duty Officer' })
    });
    if (!res.ok) throw new Error('Failed to dispatch');
    const data = await res.json();
    fetchData();
    return data;
  };

  // Update Mission Status
  const handleUpdateMissionStatus = async (
    missionId: string,
    status: string,
    note?: string,
    rescuedCount?: number
  ) => {
    const res = await fetch(`/api/missions/${missionId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, note, rescuedCount })
    });
    if (!res.ok) throw new Error('Failed to update mission');
    const data = await res.json();
    fetchData();
    return data;
  };

  // Shelter Occupancy Handler
  const handleUpdateShelterOccupancy = async (shelterId: string, delta: number) => {
    const res = await fetch(`/api/shelters/${shelterId}/occupancy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ delta })
    });
    if (!res.ok) throw new Error('Failed to update occupancy');
    const data = await res.json();
    fetchData();
    return data;
  };

  // Transfer Resource Handler
  const handleTransferResource = async (payload: any) => {
    const res = await fetch('/api/resources/transfer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to transfer resource');
    const data = await res.json();
    fetchData();
    return data;
  };

  // Broadcast Alert Handler
  const handleBroadcastAlert = async (payload: any) => {
    const res = await fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to broadcast');
    const data = await res.json();
    fetchData();
    return data;
  };

  // Simulate Surge
  const handleTriggerSurge = async () => {
    try {
      await fetch('/api/demo/simulate-surge', { method: 'POST' });
      soundAlertManager.playCriticalAlarm();
      fetchData();
    } catch {
      // Ignored
    }
  };

  // Reset Demo Data
  const handleResetData = async () => {
    try {
      await fetch('/api/demo/reset', { method: 'POST' });
      soundAlertManager.playDispatchChime();
      fetchData();
    } catch {
      // Ignored
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-rose-500 selection:text-white">
      {/* Refined Navigation Bar */}
      <Navbar
        currentRole={currentRole}
        onSelectRole={role => setCurrentRole(role)}
        audioEnabled={audioEnabled}
        onToggleAudio={setAudioEnabled}
        onResetData={handleResetData}
        isConnected={isConnected}
      />

      {/* Role Workstations */}
      <main className="flex-1 pb-12">
        {currentRole === 'CITIZEN' && (
          <CitizenDashboard
            shelters={shelters}
            myIncidents={incidents}
            activeAlerts={alerts.filter(a => a.active)}
            onSubmitSOS={handleSubmitSOS}
            onRefresh={fetchData}
          />
        )}

        {currentRole === 'VOLUNTEER' && currentUser && (
          <VolunteerDashboard
            currentUser={currentUser}
            missions={missions}
            incidents={incidents}
            onUpdateMissionStatus={handleUpdateMissionStatus}
            onRefresh={fetchData}
          />
        )}

        {currentRole === 'NGO' && (
          <NGODashboard
            shelters={shelters}
            resources={resources}
            movements={movements}
            projections={projections}
            onUpdateOccupancy={handleUpdateShelterOccupancy}
            onTransferResource={handleTransferResource}
            onRefresh={fetchData}
          />
        )}

        {currentRole === 'GOVERNMENT' && (
          <EOCCommandCenter
            kpis={kpis}
            incidents={incidents}
            shelters={shelters}
            rescueTeams={rescueTeams.length > 0 ? rescueTeams : (storeDefaults().rescueTeams as any)}
            missions={missions}
            disasterZones={disasterZones.length > 0 ? disasterZones : (storeDefaults().disasterZones as any)}
            sitrep={sitrep}
            onDispatchMission={handleDispatchMission}
            onOpenBroadcastModal={() => setBroadcastModalOpen(true)}
            onRefresh={fetchData}
          />
        )}

        {currentRole === 'ADMIN' && (
          <AdminDashboard
            auditLogs={auditLogs}
            rescueTeams={rescueTeams.length > 0 ? rescueTeams : (storeDefaults().rescueTeams as any)}
            disasterZones={disasterZones.length > 0 ? disasterZones : (storeDefaults().disasterZones as any)}
            isConnected={isConnected}
            onTriggerSurge={handleTriggerSurge}
            onResetData={handleResetData}
            onRefresh={fetchData}
          />
        )}
      </main>

      {/* Broadcast Red Alert Composer Modal */}
      <BroadcastAlertModal
        isOpen={broadcastModalOpen}
        onClose={() => setBroadcastModalOpen(false)}
        onBroadcast={handleBroadcastAlert}
      />

      {/* Clean Minimalist Footer */}
      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-500 font-medium">
        <div className="mx-auto max-w-7xl px-4 flex flex-wrap items-center justify-between gap-2">
          <span>RescueGrid Disaster Response Network</span>
          <span>Adyar River Inundation Tactical Sector Active</span>
        </div>
      </footer>
    </div>
  );
}

// Fallback helper for initial render safety
function storeDefaults() {
  return {
    rescueTeams: [
      {
        id: 'team-ndrf-04',
        name: 'NDRF Quick Action Batt 04',
        teamType: 'SPECIAL_TACTICAL',
        leaderName: 'Inspector Vikram Rathore',
        contactNumber: '+91 94444 88776',
        location: { type: 'Point', coordinates: [80.248, 13.085] },
        status: 'AVAILABLE',
        capabilities: ['BOAT_RESCUE', 'MEDICAL_TRAINED', 'HEAVY_EXTRICATION'],
        equipment: ['2x Inflatable Zodiac Boats', 'Hydraulic Spreaders'],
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
        equipment: ['ICU Ventilator', 'Trauma Kit'],
        currentCapacity: 4,
        activeMissionsCount: 0,
        avgSpeedKmph: 45
      }
    ],
    disasterZones: [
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
        riskFactors: ['River water level 2.8m above danger mark']
      }
    ]
  };
}

export default App;
