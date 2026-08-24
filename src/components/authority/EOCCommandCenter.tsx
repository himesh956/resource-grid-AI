import React, { useState, useMemo } from 'react';
import {
  Incident,
  Shelter,
  RescueTeam,
  Mission,
  DisasterZone,
  CommandSummaryKPIs
} from '../../types.js';
import {
  ShieldAlert,
  Radio,
  Sparkles,
  Users,
  Search,
  Send,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Heart,
  Truck,
  Building,
  Navigation,
  LifeBuoy,
  ChevronRight,
  RefreshCw,
  X
} from 'lucide-react';
import { LiveMap } from '../common/LiveMap.js';
import { PriorityScoreBreakdown } from '../common/PriorityScoreBreakdown.js';
import { calculateSmartCandidateScores } from '../../utils/geo.js';
import { soundAlertManager } from '../../utils/soundAlert.js';
import { StatCard } from '../ui/StatCard.js';
import { Badge } from '../ui/Badge.js';
import { Button } from '../ui/Button.js';
import { Card, CardHeader, CardContent } from '../ui/Card.js';

interface EOCCommandCenterProps {
  kpis: CommandSummaryKPIs;
  incidents: Incident[];
  shelters: Shelter[];
  rescueTeams: RescueTeam[];
  missions: Mission[];
  disasterZones: DisasterZone[];
  sitrep: {
    briefing: string;
    keyDirectives: string[];
    isAiGenerated: boolean;
  } | null;
  onDispatchMission: (incidentId: string, candidateId: string) => Promise<any>;
  onOpenBroadcastModal: () => void;
  onRefresh: () => void;
}

export const EOCCommandCenter: React.FC<EOCCommandCenterProps> = ({
  kpis,
  incidents,
  shelters,
  rescueTeams,
  missions,
  disasterZones,
  sitrep,
  onDispatchMission,
  onOpenBroadcastModal,
  onRefresh
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'ASSIGNED' | 'RESOLVED'>('ALL');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    incidents[0]?.id || null
  );

  // Dispatch Modal
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [selectedIncidentForDispatch, setSelectedIncidentForDispatch] = useState<Incident | null>(null);
  const [dispatching, setDispatching] = useState(false);

  // Filtered Incidents
  const filteredIncidents = useMemo(() => {
    return incidents.filter(inc => {
      const matchQuery =
        inc.incidentCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.emergencyType.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'PENDING' && inc.status === 'PENDING') ||
        (statusFilter === 'ASSIGNED' && (inc.status === 'ASSIGNED' || inc.status === 'IN_PROGRESS')) ||
        (statusFilter === 'RESOLVED' && inc.status === 'RESOLVED');

      return matchQuery && matchStatus;
    });
  }, [incidents, searchQuery, statusFilter]);

  const selectedIncident = useMemo(() => {
    return incidents.find(i => i.id === selectedIncidentId) || filteredIncidents[0] || null;
  }, [incidents, selectedIncidentId, filteredIncidents]);

  // Handle Smart Match candidate evaluation
  const rankedCandidates = useMemo(() => {
    if (!selectedIncidentForDispatch) return [];
    return calculateSmartCandidateScores(selectedIncidentForDispatch, rescueTeams);
  }, [selectedIncidentForDispatch, rescueTeams]);

  const handleOpenDispatch = (inc: Incident) => {
    setSelectedIncidentForDispatch(inc);
    setDispatchModalOpen(true);
  };

  const handleExecuteDispatch = async (candidateId: string) => {
    if (!selectedIncidentForDispatch) return;
    setDispatching(true);
    try {
      await onDispatchMission(selectedIncidentForDispatch.id, candidateId);
      soundAlertManager.playDispatchChime();
      setDispatchModalOpen(false);
      onRefresh();
    } catch {
      // Error handling
    } finally {
      setDispatching(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Top Operational Command Summary Ribbon */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          id="stat-critical-incidents"
          title="Critical Triage"
          value={kpis.criticalIncidents}
          subtitle="Immediate Danger"
          icon={ShieldAlert}
          variant="danger"
        />
        <StatCard
          id="stat-active-missions"
          title="Active Missions"
          value={kpis.activeMissions}
          subtitle="Squads En Route"
          icon={Truck}
          variant="info"
        />
        <StatCard
          id="stat-rescued-souls"
          title="Rescued Souls"
          value={kpis.totalRescuedSouls}
          subtitle="Safely Extricated"
          icon={Heart}
          variant="success"
        />
        <StatCard
          id="stat-shelter-occupancy"
          title="Shelter Vacancy"
          value={`${kpis.shelterStats.occupancyPercentage}%`}
          subtitle={`${kpis.shelterStats.currentOccupancy} / ${kpis.shelterStats.totalCapacity}`}
          icon={Building}
          variant={kpis.shelterStats.occupancyPercentage > 85 ? 'warning' : 'neutral'}
        />
        <StatCard
          id="stat-available-units"
          title="Available Units"
          value={`${kpis.availableTeams} / ${kpis.totalTeams}`}
          subtitle="Ready for Tasking"
          icon={Zap}
          variant="info"
        />
        <StatCard
          id="stat-pending-triage"
          title="Pending Triage"
          value={kpis.pendingUnservedCount}
          subtitle="Awaiting Dispatch"
          icon={Clock}
          variant={kpis.pendingUnservedCount > 0 ? 'warning' : 'neutral'}
        />
      </div>

      {/* AI Situational Briefing & Broadcast Alert Banner */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-600" />
                <span className="text-xs font-bold text-violet-900 uppercase tracking-wide">
                  AI Situational Intelligence Briefing (Gemini 3.7 Flash)
                </span>
              </div>
              <Badge variant="ai" size="sm">
                Real-Time Synthesis
              </Badge>
            </div>

            <p className="text-xs text-slate-800 leading-relaxed font-medium">
              {sitrep?.briefing ||
                'Adyar river basin water level surged to +2.8m above danger mark following 4,000 cusecs reservoir discharge. Priority dispatch clustered at Sector 4 residential pocket with 14 trapped citizens and 1 critical ALS trauma requirement.'}
            </p>

            {sitrep?.keyDirectives && sitrep.keyDirectives.length > 0 && (
              <div className="space-y-1.5 pt-1 border-t border-violet-200/80">
                <div className="text-[11px] font-bold text-violet-900 uppercase tracking-wider">
                  Actionable Command Directives:
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {sitrep.keyDirectives.map((d, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-rose-600" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Crisis Broadcast Relay
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Transmit urgent push notifications, evacuation orders, and VHF frequency updates to all citizen portals.
            </p>
          </div>

          <div className="pt-3">
            <Button
              variant="danger"
              size="md"
              icon={Send}
              onClick={onOpenBroadcastModal}
              className="w-full"
            >
              Compose Emergency Broadcast
            </Button>
          </div>
        </div>
      </div>

      {/* Main Operational Split Layout: Left Feed / Right GIS Map & Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Live Triage Incidents Feed (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="shadow-xs border-slate-200">
            <CardHeader
              title="Live Triage Incident Queue"
              subtitle="Deterministic Priority Matrix"
              action={
                <Button variant="ghost" size="sm" icon={RefreshCw} onClick={onRefresh}>
                  Refresh
                </Button>
              }
            />

            <CardContent className="p-3 space-y-3">
              {/* Search & Status Filters */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search incident code, location, hazard..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-[11px] font-semibold text-slate-600">
                  {(['ALL', 'PENDING', 'ASSIGNED', 'RESOLVED'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setStatusFilter(tab)}
                      className={`flex-1 rounded-md py-1 text-center transition-colors cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-white text-slate-900 font-bold shadow-xs'
                          : 'hover:text-slate-900'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Incidents List */}
              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {filteredIncidents.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No incidents match current filter criteria.
                  </div>
                ) : (
                  filteredIncidents.map(inc => {
                    const isSelected = selectedIncident?.id === inc.id;
                    const isCritical = inc.priorityClassification === 'CRITICAL';

                    return (
                      <div
                        key={inc.id}
                        id={`incident-item-${inc.incidentCode}`}
                        onClick={() => setSelectedIncidentId(inc.id)}
                        className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-slate-900 bg-slate-50/90 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {inc.incidentCode}
                            </span>
                            <Badge
                              variant={
                                inc.priorityClassification === 'CRITICAL'
                                  ? 'critical'
                                  : inc.priorityClassification === 'HIGH'
                                  ? 'warning'
                                  : 'info'
                              }
                              size="sm"
                            >
                              {inc.priorityClassification} ({inc.priorityScore})
                            </Badge>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            {inc.status}
                          </span>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">
                            {inc.emergencyType} • {inc.affectedPeople.total} Trapped
                          </span>
                          <span className="text-[11px] text-slate-500">{inc.address}</span>
                        </div>

                        <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {inc.description}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                          <div className="flex flex-wrap gap-1">
                            {inc.requirements.medicalAssistance && (
                              <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 border border-rose-100 font-medium">
                                🩺 Medical
                              </span>
                            )}
                            {inc.requirements.boatRequired && (
                              <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700 border border-sky-100 font-medium">
                                🚤 Boat
                              </span>
                            )}
                          </div>

                          {inc.status === 'PENDING' ? (
                            <Button
                              variant="danger"
                              size="sm"
                              icon={Zap}
                              onClick={e => {
                                e.stopPropagation();
                                handleOpenDispatch(inc);
                              }}
                            >
                              Smart Dispatch
                            </Button>
                          ) : (
                            <span className="font-semibold text-sky-700">
                              Assigned: {inc.assignedTeamName || 'Unit Active'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Interactive Map & Selected Incident Inspector (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Interactive GIS Map */}
          <LiveMap
            incidents={incidents}
            shelters={shelters}
            rescueTeams={rescueTeams}
            disasterZones={disasterZones}
            selectedIncident={selectedIncident}
            onSelectIncident={inc => setSelectedIncidentId(inc.id)}
            height="380px"
          />

          {/* Selected Incident Detailed Inspector */}
          {selectedIncident && (
            <Card className="shadow-xs border-slate-200">
              <CardHeader
                title={
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {selectedIncident.incidentCode}
                    </span>
                    <span className="text-xs font-normal text-slate-500">
                      • Reported by {selectedIncident.reporterName} ({selectedIncident.reporterPhone})
                    </span>
                  </div>
                }
                action={
                  selectedIncident.status === 'PENDING' ? (
                    <Button
                      variant="danger"
                      size="sm"
                      icon={Zap}
                      onClick={() => handleOpenDispatch(selectedIncident)}
                    >
                      AI Smart Match & Dispatch
                    </Button>
                  ) : (
                    <Badge variant="success">Assigned & Active</Badge>
                  )
                }
              />

              <CardContent className="p-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Location & Landmark
                    </div>
                    <div className="text-xs font-semibold text-slate-800">{selectedIncident.address}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      Coordinates: {selectedIncident.location.coordinates.join(', ')}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Affected Demographics
                    </div>
                    <div className="text-xs font-semibold text-slate-800">
                      {selectedIncident.affectedPeople.total} Stranded Souls
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {selectedIncident.affectedPeople.children} Children •{' '}
                      {selectedIncident.affectedPeople.elderly} Elderly •{' '}
                      {selectedIncident.affectedPeople.pregnant} Pregnant •{' '}
                      {selectedIncident.affectedPeople.injured} Injured
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Distress Call Narrative
                  </div>
                  <p className="rounded-lg bg-slate-50 border border-slate-200/80 p-3 text-xs text-slate-700 leading-relaxed font-medium">
                    "{selectedIncident.description}"
                  </p>
                </div>

                {/* Explainable AI Priority Breakdown */}
                <PriorityScoreBreakdown
                  score={selectedIncident.priorityScore}
                  classification={selectedIncident.priorityClassification}
                  factors={selectedIncident.priorityFactors}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* 1-Click Multi-Factor Smart Dispatch Modal */}
      {dispatchModalOpen && selectedIncidentForDispatch && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-rose-50 p-2 text-rose-600 border border-rose-100">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Smart Resource Match & Tactical Unit Dispatch
                  </h3>
                  <p className="text-xs text-slate-500">
                    Evaluating candidate units by ETA, capabilities, and capacity
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDispatchModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between font-bold text-slate-900">
                <span>Incident: {selectedIncidentForDispatch.incidentCode} ({selectedIncidentForDispatch.emergencyType})</span>
                <span className="text-rose-600">{selectedIncidentForDispatch.priorityClassification} ({selectedIncidentForDispatch.priorityScore}/100)</span>
              </div>
              <p className="text-slate-600">{selectedIncidentForDispatch.address}</p>
              <div className="text-[11px] text-slate-500">
                Requires: {selectedIncidentForDispatch.requirements.boatRequired ? 'Inflatable Boat • ' : ''}
                {selectedIncidentForDispatch.requirements.medicalAssistance ? 'ALS Trauma Paramedic • ' : ''}
                {selectedIncidentForDispatch.affectedPeople.total} Stranded souls
              </div>
            </div>

            {/* Ranked Candidate Units List */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Ranked Tactical Units:
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {rankedCandidates.map((cand, idx) => (
                  <div
                    key={cand.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs hover:border-slate-300"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white font-mono">
                          #{idx + 1}
                        </span>
                        <span className="font-bold text-xs text-slate-900">{cand.name}</span>
                        <Badge variant={cand.fitPercentage >= 85 ? 'success' : 'info'} size="sm">
                          {cand.fitPercentage}% Match
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                        <span>Distance: <b>{cand.distanceKm} km</b></span>
                        <span>•</span>
                        <span>Estimated ETA: <b>{cand.etaMinutes} mins</b></span>
                        <span>•</span>
                        <span>Lead: {cand.leaderName}</span>
                      </div>

                      <div className="text-[10px] text-slate-400">
                        Capabilities: {cand.capabilities.join(', ')}
                      </div>
                    </div>

                    <Button
                      variant={idx === 0 ? 'danger' : 'primary'}
                      size="sm"
                      icon={Send}
                      loading={dispatching}
                      onClick={() => handleExecuteDispatch(cand.id)}
                    >
                      Dispatch Unit
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
