import React, { useState, useEffect } from 'react';
import {
  EmergencyType,
  Shelter,
  Incident,
  BroadcastAlert
} from '../../types.js';
import {
  Radio,
  MapPin,
  Users,
  AlertTriangle,
  Send,
  LifeBuoy,
  HeartPulse,
  Home,
  CheckCircle2,
  Clock,
  Wifi,
  WifiOff,
  Navigation,
  Droplets,
  ShieldAlert,
  Flame,
  Activity,
  Plus,
  Minus
} from 'lucide-react';
import { PriorityScoreBreakdown } from '../common/PriorityScoreBreakdown.js';
import { OfflineQueueManager, QueuedSOS } from '../../utils/offlineQueue.js';
import { haversineDistanceKm } from '../../utils/geo.js';
import { soundAlertManager } from '../../utils/soundAlert.js';
import { Badge } from '../ui/Badge.js';
import { Button } from '../ui/Button.js';
import { Card, CardHeader, CardContent } from '../ui/Card.js';

interface CitizenDashboardProps {
  shelters: Shelter[];
  myIncidents: Incident[];
  activeAlerts: BroadcastAlert[];
  onSubmitSOS: (payload: any) => Promise<any>;
  onRefresh: () => void;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  shelters,
  myIncidents,
  activeAlerts,
  onSubmitSOS,
  onRefresh
}) => {
  // Form State
  const [emergencyType, setEmergencyType] = useState<EmergencyType>('FLOOD');
  const [reporterName, setReporterName] = useState('Aarav Patel');
  const [reporterPhone, setReporterPhone] = useState('+91 98200 11223');
  const [address, setAddress] = useState('Door 24, 3rd Main Rd, River View Enclave, Sector 4');
  const [coords, setCoords] = useState<[number, number]>([80.244, 13.083]); // [lng, lat]
  const [totalStranded, setTotalStranded] = useState(5);
  const [children, setChildren] = useState(1);
  const [elderly, setElderly] = useState(1);
  const [disabled, setDisabled] = useState(0);
  const [pregnant, setPregnant] = useState(1);
  const [injured, setInjured] = useState(1);
  const [waterLevelMeters, setWaterLevelMeters] = useState(2.1);
  const [medicalAssistance, setMedicalAssistance] = useState(true);
  const [boatRequired, setBoatRequired] = useState(true);
  const [heavyExtrication, setHeavyExtrication] = useState(false);
  const [description, setDescription] = useState(
    'Ground floor submerged completely up to ceiling. 5 people on terrace, grandmother has severe chest pain and infant needs milk. Water current very strong!'
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<any | null>(null);
  const [offlineQueue, setOfflineQueue] = useState<QueuedSOS[]>([]);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    setOfflineQueue(OfflineQueueManager.getQueue());
  }, []);

  // Handle GPS coordinate capture
  const handleAutoGPS = () => {
    setLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setCoords([parseFloat(pos.coords.longitude.toFixed(5)), parseFloat(pos.coords.latitude.toFixed(5))]);
          setLocating(false);
        },
        () => {
          setCoords([80.244, 13.083]);
          setLocating(false);
        },
        { timeout: 5000 }
      );
    } else {
      setCoords([80.244, 13.083]);
      setLocating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitSuccess(null);

    const payload = {
      reporterName,
      reporterPhone,
      emergencyType,
      location: { type: 'Point', coordinates: coords },
      address,
      affectedPeople: {
        total: totalStranded,
        children,
        elderly,
        disabled,
        pregnant,
        injured
      },
      environmentalHazards: {
        waterLevelMeters: emergencyType === 'FLOOD' ? waterLevelMeters : 0,
        buildingCollapseRisk: emergencyType === 'BUILDING_COLLAPSE' || heavyExtrication,
        fireTrapped: emergencyType === 'FIRE'
      },
      requirements: {
        medicalAssistance: medicalAssistance || injured > 0,
        boatRequired: boatRequired || waterLevelMeters > 1.2,
        foodWaterNeeded: true,
        heavyExtrication
      },
      description
    };

    if (simulatedOffline) {
      const queued = OfflineQueueManager.saveToQueue(payload);
      setOfflineQueue(OfflineQueueManager.getQueue());
      setSubmitSuccess({
        isOffline: true,
        localId: queued.localId,
        message: 'Network offline. SOS stored in local mesh queue and will auto-sync when connection restores.'
      });
      setSubmitting(false);
      return;
    }

    try {
      const res = await onSubmitSOS(payload);
      setSubmitSuccess(res);
      soundAlertManager.playCriticalAlarm();
      onRefresh();
    } catch {
      const queued = OfflineQueueManager.saveToQueue(payload);
      setOfflineQueue(OfflineQueueManager.getQueue());
      setSubmitSuccess({
        isOffline: true,
        localId: queued.localId,
        message: 'Connection dropped. SOS safely stored in offline queue.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncOffline = async () => {
    setSubmitting(true);
    const result = await OfflineQueueManager.flushQueue(onSubmitSOS);
    setOfflineQueue(OfflineQueueManager.getQueue());
    setSubmitting(false);
    onRefresh();
    if (result.synced > 0) {
      soundAlertManager.playDispatchChime();
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Broadcast Emergency Alerts Banner */}
      {activeAlerts.length > 0 && (
        <div className="space-y-3">
          {activeAlerts.map(alt => (
            <div
              key={alt.id}
              className="flex items-start gap-3.5 rounded-xl border border-rose-200 bg-rose-50/90 p-4 text-rose-900 shadow-xs"
            >
              <div className="rounded-lg bg-rose-600 p-2 text-white shrink-0 mt-0.5">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="critical" size="sm">
                    {alt.severity} BROADCAST
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-rose-700">{alt.alertCode}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{alt.title}</h4>
                <p className="text-xs text-rose-900 leading-relaxed">{alt.message}</p>
                <div className="pt-0.5 text-[11px] text-rose-700 font-medium">
                  Issued by: {alt.issuedByName}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Network Connectivity & Offline Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div
            className={`rounded-lg p-2 ${
              simulatedOffline
                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
            }`}
          >
            {simulatedOffline ? <WifiOff className="h-5 w-5" /> : <Wifi className="h-5 w-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                {simulatedOffline ? 'Offline Mesh Resiliency Mode' : 'Connected to Adyar Sector 4 Relay'}
              </span>
              {offlineQueue.length > 0 && (
                <Badge variant="warning" size="sm">
                  {offlineQueue.length} Queued SOS
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              {simulatedOffline
                ? 'Simulating zero connectivity. Local storage guarantees zero distress signal loss.'
                : 'Direct high-priority dispatch pipeline active.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSimulatedOffline(!simulatedOffline)}
          >
            {simulatedOffline ? 'Reconnect Network' : 'Test Offline Mode'}
          </Button>
          {offlineQueue.length > 0 && (
            <Button
              variant="primary"
              size="sm"
              icon={Send}
              loading={submitting}
              onClick={handleSyncOffline}
            >
              Sync Queued ({offlineQueue.length})
            </Button>
          )}
        </div>
      </div>

      {/* Main Grid: Left SOS Submission / Right Live Tracking & Nearby Shelters */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: SOS Distress Submission Form (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="shadow-xs border-slate-200">
            <CardHeader
              title={
                <div className="flex items-center gap-2.5">
                  <div className="rounded-lg bg-rose-600 p-2 text-white shadow-xs">
                    <Radio className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Transmit Emergency Distress Signal</h2>
                    <p className="text-xs text-slate-500 font-normal">
                      Instant explainable priority triage & automated tactical rescue dispatch
                    </p>
                  </div>
                </div>
              }
              action={<Badge variant="critical">112 INTEGRATED</Badge>}
            />

            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* 1. Emergency Type Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    1. Select Disaster / Emergency Type
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {(
                      [
                        { type: 'FLOOD', label: 'Flood', icon: Droplets, color: 'text-sky-600' },
                        { type: 'TRAPPED', label: 'Trapped', icon: Users, color: 'text-amber-600' },
                        { type: 'MEDICAL', label: 'Medical', icon: HeartPulse, color: 'text-rose-600' },
                        { type: 'BUILDING_COLLAPSE', label: 'Collapse', icon: AlertTriangle, color: 'text-orange-600' },
                        { type: 'FIRE', label: 'Fire', icon: Flame, color: 'text-red-600' },
                        { type: 'CYCLONE', label: 'Cyclone', icon: Navigation, color: 'text-indigo-600' }
                      ] as const
                    ).map(item => {
                      const Icon = item.icon;
                      const isSel = emergencyType === item.type;
                      return (
                        <button
                          type="button"
                          key={item.type}
                          onClick={() => setEmergencyType(item.type)}
                          className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition-all cursor-pointer ${
                            isSel
                              ? 'border-rose-600 bg-rose-50 text-rose-900 shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className={`h-4 w-4 ${isSel ? 'text-rose-600' : item.color}`} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Location & GPS Capture */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                      2. Location & GPS Geopoint
                    </label>
                    <button
                      type="button"
                      onClick={handleAutoGPS}
                      disabled={locating}
                      className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      <Navigation className={`h-3 w-3 ${locating ? 'animate-spin' : ''}`} />
                      <span>{locating ? 'Capturing GPS...' : 'Auto-Capture My GPS'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        placeholder="Street address or local landmark"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        readOnly
                        value={`${coords[1]}, ${coords[0]}`}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Stranded Demographics & Vulnerability Matrix */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    3. Stranded Demographics (Triage Factors)
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2 text-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Total Stranded</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => setTotalStranded(Math.max(1, totalStranded - 1))}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-sm font-bold text-slate-900">{totalStranded}</span>
                        <button
                          type="button"
                          onClick={() => setTotalStranded(totalStranded + 1)}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2 text-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Children (&lt;10)</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => setChildren(Math.max(0, children - 1))}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-sm font-bold text-amber-700">{children}</span>
                        <button
                          type="button"
                          onClick={() => setChildren(children + 1)}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2 text-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Elderly (65+)</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => setElderly(Math.max(0, elderly - 1))}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-sm font-bold text-amber-700">{elderly}</span>
                        <button
                          type="button"
                          onClick={() => setElderly(elderly + 1)}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2 text-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Pregnant</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => setPregnant(Math.max(0, pregnant - 1))}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-sm font-bold text-rose-600">{pregnant}</span>
                        <button
                          type="button"
                          onClick={() => setPregnant(pregnant + 1)}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2 text-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Injured</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => setInjured(Math.max(0, injured - 1))}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-sm font-bold text-rose-600">{injured}</span>
                        <button
                          type="button"
                          onClick={() => setInjured(injured + 1)}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2 text-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Disabled</span>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => setDisabled(Math.max(0, disabled - 1))}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-sm font-bold text-amber-700">{disabled}</span>
                        <button
                          type="button"
                          onClick={() => setDisabled(disabled + 1)}
                          className="rounded bg-white border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Flood Water Level Slider (if FLOOD) */}
                {emergencyType === 'FLOOD' && (
                  <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-sky-900">Measured Flood Water Level:</span>
                      <span className="font-mono text-sky-700 font-bold">{waterLevelMeters} meters</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="4.0"
                      step="0.1"
                      value={waterLevelMeters}
                      onChange={e => setWaterLevelMeters(parseFloat(e.target.value))}
                      className="w-full accent-rose-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                      <span>Ankle (0.2m)</span>
                      <span>Waist (1.0m)</span>
                      <span>Chest (1.5m Danger)</span>
                      <span>Submerged (2.5m+)</span>
                    </div>
                  </div>
                )}

                {/* 5. Requirement Checkboxes */}
                <div className="flex flex-wrap gap-2.5">
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={medicalAssistance}
                      onChange={e => setMedicalAssistance(e.target.checked)}
                      className="rounded accent-rose-600"
                    />
                    <span>Critical Medical / Oxygen Needed</span>
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={boatRequired}
                      onChange={e => setBoatRequired(e.target.checked)}
                      className="rounded accent-rose-600"
                    />
                    <span>Rescue Boat / Raft Needed</span>
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={heavyExtrication}
                      onChange={e => setHeavyExtrication(e.target.checked)}
                      className="rounded accent-rose-600"
                    />
                    <span>Heavy Debris Extrication</span>
                  </label>
                </div>

                {/* 6. Detailed Description */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    4. Situation Details & Hazards
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Describe trapped location (roof/terrace), medical condition, or urgent threats..."
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-none leading-relaxed"
                  />
                </div>

                {/* 7. Submit Button */}
                <Button
                  type="submit"
                  variant="danger"
                  size="lg"
                  icon={LifeBuoy}
                  loading={submitting}
                  className="w-full text-base py-3"
                >
                  {submitting ? 'TRANSMITTING DISTRESS SIGNAL...' : 'TRANSMIT EMERGENCY SOS NOW'}
                </Button>
              </form>

              {/* Instant Triage Result Feedback */}
              {submitSuccess && (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <span>
                      {submitSuccess.isOffline
                        ? 'SOS Stored in Local Mesh Queue'
                        : `Distress Incident Logged: ${submitSuccess.incident?.incidentCode}`}
                    </span>
                  </div>
                  {submitSuccess.priority && (
                    <PriorityScoreBreakdown
                      score={submitSuccess.priority.score}
                      classification={submitSuccess.priority.classification}
                      factors={submitSuccess.priority.breakdown}
                    />
                  )}
                  {submitSuccess.duplicateInfo?.isDuplicate && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                      ℹ️ <b>Spatio-Temporal Cluster Linked:</b> Co-located within {submitSuccess.duplicateInfo.distanceMeters}m of nearby distress call. Grouped into single tactical squad response.
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live SOS Tracking & Nearby Shelters (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active SOS Tracker */}
          <Card className="shadow-xs border-slate-200">
            <CardHeader
              title={
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <span>My Active Distress Tracking</span>
                </div>
              }
              action={<span className="text-xs font-semibold text-slate-500 font-mono">{myIncidents.length} Records</span>}
            />

            <CardContent className="p-4 space-y-3">
              {myIncidents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  No active SOS signals transmitted from this session.
                </div>
              ) : (
                <div className="space-y-3">
                  {myIncidents.slice(0, 2).map(inc => (
                    <div
                      key={inc.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-slate-900">{inc.incidentCode}</span>
                        <Badge
                          variant={inc.priorityClassification === 'CRITICAL' ? 'critical' : 'warning'}
                          size="sm"
                        >
                          {inc.priorityClassification} ({inc.priorityScore}/100)
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-700 line-clamp-2">{inc.description}</p>

                      {/* Status Step Progression */}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                        {(['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'] as const).map(
                          (st, i) => {
                            const isReached =
                              st === inc.status ||
                              (inc.status === 'ASSIGNED' && i <= 1) ||
                              (inc.status === 'RESOLVED' && i <= 3);
                            return (
                              <div key={st} className="flex items-center gap-1 text-[10px] font-semibold">
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    isReached ? 'bg-rose-600' : 'bg-slate-300'
                                  }`}
                                />
                                <span className={isReached ? 'text-slate-900 font-bold' : 'text-slate-400'}>
                                  {st}
                                </span>
                              </div>
                            );
                          }
                        )}
                      </div>

                      {inc.assignedTeamName && (
                        <div className="rounded-lg bg-sky-50 border border-sky-200 p-2 text-xs text-sky-900">
                          ⚡ <b>Tactical Unit Dispatched:</b> {inc.assignedTeamName}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Nearby Relief Shelters */}
          <Card className="shadow-xs border-slate-200">
            <CardHeader
              title={
                <div className="flex items-center gap-2">
                  <Home className="h-4 w-4 text-emerald-600" />
                  <span>Nearby Relief Shelters</span>
                </div>
              }
              action={<Badge variant="success" size="sm">Live Vacancies</Badge>}
            />

            <CardContent className="p-4 space-y-3">
              {shelters.map(s => {
                const [sLng, sLat] = s.location.coordinates;
                const dist = haversineDistanceKm(coords[1], coords[0], sLat, sLng);
                const isNearCap = s.occupancyPercentage >= 90;

                return (
                  <div
                    key={s.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{s.name}</h4>
                        <p className="text-[11px] text-slate-500">{s.address}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-xs font-bold text-slate-800">{dist} km</span>
                        <div className="text-[10px] text-slate-400">Distance</div>
                      </div>
                    </div>

                    {/* Occupancy Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-medium">
                        <span className="text-slate-500">Occupancy</span>
                        <span className={isNearCap ? 'text-amber-700 font-bold' : 'text-emerald-700'}>
                          {s.currentOccupancy} / {s.totalCapacity} ({s.occupancyPercentage}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${isNearCap ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${s.occupancyPercentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Amenities Badges */}
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      {s.amenities.medicalSupport && (
                        <span className="rounded bg-white px-2 py-0.5 border border-slate-200 font-medium text-slate-700">
                          🩺 Medical Camp
                        </span>
                      )}
                      {s.amenities.generatorBackup && (
                        <span className="rounded bg-white px-2 py-0.5 border border-slate-200 font-medium text-slate-700">
                          ⚡ Generator
                        </span>
                      )}
                      <span className="rounded bg-white px-2 py-0.5 border border-slate-200 font-medium text-slate-700">
                        💧 {s.amenities.potableWaterLitres}L Water
                      </span>
                    </div>

                    {/* Diversion Warning if Near Capacity */}
                    {isNearCap && s.diversionTargetName && (
                      <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 p-2 text-xs text-amber-900">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                        <div className="text-[11px] leading-tight">
                          <b>Shelter Near Saturation:</b> Automated diversion is directing arrivals to{' '}
                          <b>{s.diversionTargetName}</b>.
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
