import React, { useState } from 'react';
import {
  Shelter,
  ResourceItem,
  ResourceMovement,
  ZoneDemandProjection
} from '../../types.js';
import {
  Building,
  Truck,
  Droplets,
  Package,
  AlertTriangle,
  Send,
  Plus,
  Minus,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Clock,
  RefreshCw,
  X
} from 'lucide-react';
import { soundAlertManager } from '../../utils/soundAlert.js';
import { StatCard } from '../ui/StatCard.js';
import { Badge } from '../ui/Badge.js';
import { Button } from '../ui/Button.js';
import { Card, CardHeader, CardContent } from '../ui/Card.js';

interface NGODashboardProps {
  shelters: Shelter[];
  resources: ResourceItem[];
  movements: ResourceMovement[];
  projections: ZoneDemandProjection[];
  onUpdateOccupancy: (shelterId: string, delta: number) => Promise<any>;
  onTransferResource: (payload: any) => Promise<any>;
  onRefresh: () => void;
}

export const NGODashboard: React.FC<NGODashboardProps> = ({
  shelters,
  resources,
  movements,
  projections,
  onUpdateOccupancy,
  onTransferResource,
  onRefresh
}) => {
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [sourceCamp, setSourceCamp] = useState(shelters[0]?.id || '');
  const [targetCamp, setTargetCamp] = useState(shelters[1]?.id || '');
  const [resourceType, setResourceType] = useState<'WATER' | 'FOOD_PACKETS' | 'BLANKETS' | 'FIRST_AID'>('WATER');
  const [quantity, setQuantity] = useState(1000);
  const [transferring, setTransferring] = useState(false);

  const handleOccupancyDelta = async (shelterId: string, delta: number) => {
    try {
      await onUpdateOccupancy(shelterId, delta);
      soundAlertManager.playDispatchChime();
      onRefresh();
    } catch {
      // Ignored
    }
  };

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setTransferring(true);
    try {
      await onTransferResource({
        fromShelterId: sourceCamp,
        toShelterId: targetCamp,
        resourceType,
        quantity,
        authorizedBy: 'Red Cross Logistics Desk'
      });
      soundAlertManager.playDispatchChime();
      setTransferModalOpen(false);
      onRefresh();
    } catch {
      // Error handling
    } finally {
      setTransferring(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Humanitarian Logistics Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
            <Building className="h-6 w-6 text-rose-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">NGO & Humanitarian Logistics Hub</h2>
              <Badge variant="success" size="sm">
                SPHERE Standards Active
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              Coordinated relief camp distribution, capacity load-balancing, and resource transfers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="md"
            icon={Truck}
            onClick={() => setTransferModalOpen(true)}
          >
            Dispatch Supply Transfer
          </Button>
          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={onRefresh}>
            Sync
          </Button>
        </div>
      </div>

      {/* Relief Camps & Shelter Capacity Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Active Relief Camps & Shelters ({shelters.length})
          </h3>
          <span className="text-xs text-slate-500">Auto-diversion triggered at 90% saturation</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shelters.map(s => {
            const isNearCap = s.occupancyPercentage >= 90;

            return (
              <Card key={s.id} className="shadow-xs border-slate-200">
                <CardHeader
                  title={s.name}
                  subtitle={s.address}
                  action={
                    <Badge variant={isNearCap ? 'warning' : 'success'} size="sm">
                      {s.occupancyPercentage}% CAP
                    </Badge>
                  }
                />

                <CardContent className="p-4 space-y-4">
                  {/* Occupancy Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600">Occupancy Load</span>
                      <span className={isNearCap ? 'text-amber-700 font-bold' : 'text-emerald-700'}>
                        {s.currentOccupancy} / {s.totalCapacity} people
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isNearCap ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${s.occupancyPercentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Amenities & Inventory */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2 text-slate-700">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Potable Water</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">
                        {s.amenities.potableWaterLitres.toLocaleString()} L
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2 text-slate-700">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Food Rations</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">
                        {s.amenities.foodPackets} Packets
                      </div>
                    </div>
                  </div>

                  {/* Diversion Banner */}
                  {isNearCap && s.diversionTargetName && (
                    <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                      <div className="text-[11px] leading-tight">
                        <b>Active Diversion:</b> Incoming arrivals directed to <b>{s.diversionTargetName}</b>.
                      </div>
                    </div>
                  )}

                  {/* Occupancy Adjuster Buttons */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="font-semibold text-slate-600">Update Intake:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOccupancyDelta(s.id, -10)}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        <Minus className="h-3 w-3" />
                        <span>10</span>
                      </button>
                      <button
                        onClick={() => handleOccupancyDelta(s.id, 10)}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        <Plus className="h-3 w-3" />
                        <span>10</span>
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Predictive SPHERE Demand Forecast Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Predictive SPHERE Humanitarian Demand Forecast (3-Hour Window)
            </h3>
          </div>
          <Badge variant="ai" size="sm">
            Depletion Projection Active
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {projections.map((p, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900">{p.zoneName}</span>
                <Badge variant={p.deficitRisk ? 'danger' : 'success'} size="sm">
                  {p.deficitRisk ? 'DEFICIT RISK' : 'STABLE'}
                </Badge>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span>Survivors Accommodated:</span>
                  <span className="font-mono font-bold text-slate-900">{p.shelteredSouls}</span>
                </div>
                <div className="flex justify-between">
                  <span>3-Hour Water Demand:</span>
                  <span className="font-mono font-bold text-sky-700">{p.waterNeededLitres} L</span>
                </div>
                <div className="flex justify-between">
                  <span>3-Hour Meal Packets:</span>
                  <span className="font-mono font-bold text-amber-700">{p.foodNeededPackets} pkts</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200">
                  <span>Depletion Saturation:</span>
                  <span className="font-semibold text-rose-600">~{p.hoursUntilDepletion} Hours</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inter-Camp Transfer History Feed */}
      <Card className="shadow-xs border-slate-200">
        <CardHeader
          title="Inter-Camp Resource Movement Trail"
          subtitle="Real-time logistics mesh ledger"
        />

        <CardContent className="p-4 space-y-2 max-h-60 overflow-y-auto">
          {movements.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              No inter-camp supply transfers logged yet.
            </div>
          ) : (
            movements.map(m => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-slate-500" />
                  <span className="font-semibold text-slate-800">
                    Transferred {m.quantity} units of {m.resourceType} from {m.fromShelterId} to {m.toShelterId}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {new Date(m.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Supply Transfer Modal */}
      {transferModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-sky-50 p-2 text-sky-600 border border-sky-100">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Authorize Supply Transfer</h3>
                  <p className="text-xs text-slate-500">Redistribute relief supplies between camps</p>
                </div>
              </div>
              <button
                onClick={() => setTransferModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteTransfer} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wide">
                  Source Relief Depot
                </label>
                <select
                  value={sourceCamp}
                  onChange={e => setSourceCamp(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2 text-slate-800"
                >
                  {shelters.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.amenities.potableWaterLitres}L Water, {s.amenities.foodPackets} pkts)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wide">
                  Destination Camp (Deficit Area)
                </label>
                <select
                  value={targetCamp}
                  onChange={e => setTargetCamp(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2 text-slate-800"
                >
                  {shelters.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.occupancyPercentage}% full)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wide">
                    Resource Type
                  </label>
                  <select
                    value={resourceType}
                    onChange={e => setResourceType(e.target.value as any)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-slate-800"
                  >
                    <option value="WATER">Potable Water (Liters)</option>
                    <option value="FOOD_PACKETS">Food Meal Packets</option>
                    <option value="BLANKETS">Emergency Blankets</option>
                    <option value="FIRST_AID">First Aid Kits</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wide">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={e => setQuantity(parseInt(e.target.value) || 100)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-slate-800 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setTransferModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={Send}
                  loading={transferring}
                >
                  Dispatch Transfer
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
