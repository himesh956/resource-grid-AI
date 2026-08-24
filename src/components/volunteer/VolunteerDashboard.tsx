import React, { useState } from 'react';
import { User, Mission, Incident, MissionStatus } from '../../types.js';
import {
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
  Navigation,
  Phone,
  Radio,
  Send,
  LifeBuoy,
  Heart,
  ChevronRight,
  Shield,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { soundAlertManager } from '../../utils/soundAlert.js';
import { StatCard } from '../ui/StatCard.js';
import { Badge } from '../ui/Badge.js';
import { Button } from '../ui/Button.js';
import { Card, CardHeader, CardContent } from '../ui/Card.js';

interface VolunteerDashboardProps {
  currentUser: User;
  missions: Mission[];
  incidents: Incident[];
  onUpdateMissionStatus: (
    missionId: string,
    status: string,
    note?: string,
    rescuedCount?: number
  ) => Promise<any>;
  onRefresh: () => void;
}

export const VolunteerDashboard: React.FC<VolunteerDashboardProps> = ({
  currentUser,
  missions,
  incidents,
  onUpdateMissionStatus,
  onRefresh
}) => {
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(
    missions[0]?.id || null
  );
  const [onDuty, setOnDuty] = useState(true);
  const [fieldNote, setFieldNote] = useState('');
  const [rescuedCountInput, setRescuedCountInput] = useState(5);
  const [updating, setUpdating] = useState(false);

  const selectedMission = missions.find(m => m.id === selectedMissionId) || missions[0] || null;
  const linkedIncident = selectedMission
    ? incidents.find(i => i.id === selectedMission.incidentId)
    : null;

  const handleAdvanceStatus = async (nextStatus: MissionStatus) => {
    if (!selectedMission) return;
    setUpdating(true);
    try {
      await onUpdateMissionStatus(
        selectedMission.id,
        nextStatus,
        fieldNote || undefined,
        nextStatus === 'COMPLETED' ? rescuedCountInput : undefined
      );
      soundAlertManager.playDispatchChime();
      setFieldNote('');
      onRefresh();
    } catch {
      // Handled
    } finally {
      setUpdating(false);
    }
  };

  const getNextStatusAction = (currentStatus: MissionStatus) => {
    switch (currentStatus) {
      case 'ASSIGNED':
        return {
          status: 'ACCEPTED' as MissionStatus,
          label: 'Acknowledge & Accept Dispatch Order',
          variant: 'primary' as const
        };
      case 'ACCEPTED':
        return {
          status: 'EN_ROUTE' as MissionStatus,
          label: 'Mark Unit En Route (Deploying Boat/Vehicle)',
          variant: 'primary' as const
        };
      case 'EN_ROUTE':
        return {
          status: 'ARRIVED' as MissionStatus,
          label: 'Confirm Arrival on Scene (At Incident Geopoint)',
          variant: 'primary' as const
        };
      case 'ARRIVED':
        return {
          status: 'COMPLETED' as MissionStatus,
          label: 'Complete Rescue Mission & Log Saved Souls',
          variant: 'success' as const
        };
      default:
        return null;
    }
  };

  const nextAction = selectedMission ? getNextStatusAction(selectedMission.status) : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Field Responder Telemetry Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
            <Truck className="h-6 w-6 text-rose-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">{currentUser.name}</h2>
              <Badge variant="info" size="sm">
                {currentUser.title || 'Field Tactical Responder'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              Sector 4 Adyar Mobile Rescue Unit • Contact: {currentUser.phone}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold">
            <span className="text-slate-500">Duty Status:</span>
            <button
              onClick={() => setOnDuty(!onDuty)}
              className={`rounded px-2 py-0.5 text-xs font-bold cursor-pointer transition-colors ${
                onDuty
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-300 text-slate-700'
              }`}
            >
              {onDuty ? 'ON ACTIVE DUTY' : 'STANDBY'}
            </button>
          </div>

          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={onRefresh}>
            Sync
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Missions Queue / Right Execution Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Assigned Rescue Missions (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="shadow-xs border-slate-200">
            <CardHeader
              title="Assigned Rescue Missions"
              subtitle="Real-Time Field Directives"
              action={
                <Badge variant="neutral" size="sm">
                  {missions.length} Missions
                </Badge>
              }
            />

            <CardContent className="p-3 space-y-2.5">
              {missions.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No active missions assigned to this unit currently.
                </div>
              ) : (
                missions.map(m => {
                  const isSelected = selectedMission?.id === m.id;
                  const isComplete = m.status === 'COMPLETED';

                  return (
                    <div
                      key={m.id}
                      onClick={() => setSelectedMissionId(m.id)}
                      className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-slate-900 bg-slate-50/90 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {m.missionCode}
                        </span>
                        <Badge
                          variant={
                            isComplete
                              ? 'success'
                              : m.status === 'ARRIVED'
                              ? 'info'
                              : m.status === 'EN_ROUTE'
                              ? 'warning'
                              : 'neutral'
                          }
                          size="sm"
                        >
                          {m.status}
                        </Badge>
                      </div>

                      <div className="mt-2 text-xs font-semibold text-slate-800">
                        Incident: {m.incidentCode || 'Direct Distress Target'}
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                        <span>Assigned by: {m.assignedBy}</span>
                        <span className="font-medium text-slate-700">
                          {m.timeline.length} Status Updates
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Mission Execution Console (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {selectedMission && (
            <Card className="shadow-xs border-slate-200">
              <CardHeader
                title={
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {selectedMission.missionCode}
                    </span>
                    <Badge
                      variant={
                        selectedMission.status === 'COMPLETED'
                          ? 'success'
                          : selectedMission.status === 'ARRIVED'
                          ? 'info'
                          : 'warning'
                      }
                    >
                      STATUS: {selectedMission.status}
                    </Badge>
                  </div>
                }
              />

              <CardContent className="p-6 space-y-6">
                {/* 4-Step Mission Progression Stepper */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Mission Lifecycle Progression:
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
                    {(['ASSIGNED', 'ACCEPTED', 'EN_ROUTE', 'ARRIVED'] as const).map(
                      (st, idx) => {
                        const stepOrder = ['ASSIGNED', 'ACCEPTED', 'EN_ROUTE', 'ARRIVED', 'COMPLETED'];
                        const currIdx = stepOrder.indexOf(selectedMission.status);
                        const isDone = currIdx >= idx;
                        const isCurrent = selectedMission.status === st;

                        return (
                          <div
                            key={st}
                            className={`rounded-lg border p-2 ${
                              isCurrent
                                ? 'border-rose-600 bg-rose-50 text-rose-900 font-bold'
                                : isDone
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-slate-200 bg-white text-slate-400'
                            }`}
                          >
                            <div className="text-[10px] text-slate-400 mb-0.5">Step {idx + 1}</div>
                            <div>{st}</div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Target Incident Telemetry */}
                {linkedIncident && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-rose-600" />
                        <span className="font-bold text-xs text-slate-900">
                          Target Location: {linkedIncident.address}
                        </span>
                      </div>
                      <Badge variant="critical" size="sm">
                        {linkedIncident.priorityClassification} ({linkedIncident.priorityScore}/100)
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed font-medium">
                      "{linkedIncident.description}"
                    </p>

                    <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 pt-1">
                      <div>
                        Stranded Souls: <b>{linkedIncident.affectedPeople.total} people</b> ({linkedIncident.affectedPeople.children} kids, {linkedIncident.affectedPeople.elderly} elderly)
                      </div>
                      <div>
                        Reporter: <b>{linkedIncident.reporterName}</b> ({linkedIncident.reporterPhone})
                      </div>
                    </div>
                  </div>
                )}

                {/* Status Action Controls */}
                {nextAction && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
                    <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Advance Mission Execution State:
                    </div>

                    {/* Rescued count input if completing */}
                    {selectedMission.status === 'ARRIVED' && (
                      <div className="flex items-center justify-between rounded-lg bg-white border border-slate-200 p-3">
                        <span className="text-xs font-bold text-slate-800">
                          Confirmed Rescued Souls Extricated:
                        </span>
                        <input
                          type="number"
                          min="1"
                          max="50"
                          value={rescuedCountInput}
                          onChange={e => setRescuedCountInput(parseInt(e.target.value) || 1)}
                          className="w-20 rounded-lg border border-slate-300 p-1.5 text-center font-mono text-xs font-bold text-slate-900"
                        />
                      </div>
                    )}

                    <div className="space-y-1">
                      <input
                        type="text"
                        value={fieldNote}
                        onChange={e => setFieldNote(e.target.value)}
                        placeholder="Add field telemetry note (e.g. Navigating boat through 1.8m current...)"
                        className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-none"
                      />
                    </div>

                    <Button
                      variant={nextAction.variant}
                      size="lg"
                      icon={Send}
                      loading={updating}
                      onClick={() => handleAdvanceStatus(nextAction.status)}
                      className="w-full"
                    >
                      {nextAction.label}
                    </Button>
                  </div>
                )}

                {/* Mission Timeline Audit Trail */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Mission Timeline Log:
                  </div>
                  <div className="space-y-1.5">
                    {selectedMission.timeline.map((evt, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-100 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-800">{evt.status}</span>
                          {evt.note && <span className="text-slate-500">- {evt.note}</span>}
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">
                          {new Date(evt.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
