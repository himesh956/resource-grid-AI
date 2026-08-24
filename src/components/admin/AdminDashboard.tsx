import React, { useState } from 'react';
import { AuditLog, DisasterZone, RescueTeam } from '../../types.js';
import {
  Activity,
  Zap,
  RefreshCw,
  Shield,
  Clock,
  Terminal,
  Cpu,
  Server,
  Radio,
  CheckCircle2,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { soundAlertManager } from '../../utils/soundAlert.js';
import { StatCard } from '../ui/StatCard.js';
import { Badge } from '../ui/Badge.js';
import { Button } from '../ui/Button.js';
import { Card, CardHeader, CardContent } from '../ui/Card.js';

interface AdminDashboardProps {
  auditLogs: AuditLog[];
  rescueTeams: RescueTeam[];
  disasterZones: DisasterZone[];
  isConnected: boolean;
  onTriggerSurge: () => void;
  onResetData: () => void;
  onRefresh: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  auditLogs,
  rescueTeams,
  disasterZones,
  isConnected,
  onTriggerSurge,
  onResetData,
  onRefresh
}) => {
  const [filterAction, setFilterAction] = useState('ALL');
  const [simulating, setSimulating] = useState(false);

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      await onTriggerSurge();
      soundAlertManager.playCriticalAlarm();
    } finally {
      setSimulating(false);
    }
  };

  const filteredLogs = auditLogs.filter(l => {
    if (filterAction === 'ALL') return true;
    return l.action.includes(filterAction);
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Infrastructure Telemetry Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Mesh Event Relay"
          value={isConnected ? 'CONNECTED' : 'DISCONNECTED'}
          subtitle="SSE Sub-50ms Stream"
          icon={Server}
          variant={isConnected ? 'success' : 'danger'}
        />
        <StatCard
          title="AI Triage Pipeline"
          value="DETERMINISTIC"
          subtitle="100% Explainable Scores"
          icon={Cpu}
          variant="ai"
        />
        <StatCard
          title="Active Sector Zones"
          value={`${disasterZones.length} Inundation Zones`}
          subtitle="Adyar Basin Polygon Active"
          icon={Shield}
          variant="warning"
        />
        <StatCard
          title="Tactical Mesh Units"
          value={`${rescueTeams.length} Units`}
          subtitle="NDRF / SDRF / Paramedics"
          icon={Radio}
          variant="info"
        />
      </div>

      {/* Disaster Surge & Fault-Injection Simulator */}
      <Card className="shadow-xs border-slate-200">
        <CardHeader
          title={
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-amber-50 p-2 text-amber-600 border border-amber-100">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Disaster Scenario Surge & Stress Simulator
                </h3>
                <p className="text-xs text-slate-500 font-normal">
                  Inject synthetic mass casualty calls to test spatial deduplication and resource matching
                </p>
              </div>
            </div>
          }
          action={
            <div className="flex items-center gap-2">
              <Button
                variant="danger"
                size="sm"
                icon={Zap}
                loading={simulating}
                onClick={handleSimulate}
              >
                Inject Mass Disaster Surge
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={RefreshCw}
                onClick={onResetData}
              >
                Reset Canonical Scenario
              </Button>
            </div>
          }
        />
      </Card>

      {/* Immutable Audit Trail Log */}
      <Card className="shadow-xs border-slate-200">
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-slate-500" />
              <span>Immutable System Audit Trail & Telemetry Logs</span>
            </div>
          }
          action={
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Filter Action:</span>
              <select
                value={filterAction}
                onChange={e => setFilterAction(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-700 text-xs font-semibold"
              >
                <option value="ALL">ALL ACTIONS</option>
                <option value="SOS_FILED">SOS_FILED</option>
                <option value="MISSION">MISSIONS</option>
                <option value="DUPLICATE">DUPLICATE_CLUSTERED</option>
                <option value="ALERT">ALERTS</option>
              </select>
            </div>
          }
        />

        <CardContent className="p-4 space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {filteredLogs.map(log => (
            <div
              key={log.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900">{log.action}</span>
                  <span className="rounded bg-white border border-slate-200 px-1.5 py-0.2 text-[10px] font-mono text-slate-600">
                    {log.actorRole} ({log.actorName})
                  </span>
                  {log.resourceId && (
                    <span className="font-mono text-[10px] text-slate-400">{log.resourceId}</span>
                  )}
                </div>
                <p className="text-xs text-slate-700 font-medium">{log.details}</p>
              </div>

              <div className="text-right font-mono text-[10px] text-slate-400 shrink-0">
                {new Date(log.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
