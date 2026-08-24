import React from 'react';
import { UserRole } from '../../types.js';
import {
  Shield,
  Volume2,
  VolumeX,
  RefreshCw,
  Radio,
  Building,
  Truck,
  Flame,
  Activity,
  SlidersHorizontal
} from 'lucide-react';
import { soundAlertManager } from '../../utils/soundAlert.js';

interface NavbarProps {
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  audioEnabled: boolean;
  onToggleAudio: (enabled: boolean) => void;
  onResetData: () => void;
  isConnected: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onSelectRole,
  audioEnabled,
  onToggleAudio,
  onResetData,
  isConnected
}) => {
  const roles: { role: UserRole; label: string; icon: React.FC<{ className?: string }> }[] = [
    { role: 'CITIZEN', label: 'Citizen SOS', icon: Radio },
    { role: 'VOLUNTEER', label: 'Field Responder', icon: Truck },
    { role: 'NGO', label: 'NGO Logistics', icon: Building },
    { role: 'GOVERNMENT', label: 'EOC Command', icon: Shield },
    { role: 'ADMIN', label: 'System Admin', icon: Activity }
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
        {/* Brand & Relay Status */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Flame className="h-5 w-5 text-rose-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                Rescue<span className="text-rose-600">Grid</span>
              </span>
              <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-block border border-slate-200">
                Disaster Response Mesh
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span
                className={`h-2 w-2 rounded-full ${
                  isConnected ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'
                }`}
              />
              <span>{isConnected ? 'Sector 4 Relay Connected' : 'Reconnecting to Mesh...'}</span>
            </div>
          </div>
        </div>

        {/* Multi-Role Quick Switcher */}
        <nav aria-label="Role Navigation" className="flex items-center gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/80">
          {roles.map(r => {
            const Icon = r.icon;
            const isSelected = currentRole === r.role;
            return (
              <button
                key={r.role}
                id={`btn-role-${r.role.toLowerCase()}`}
                onClick={() => onSelectRole(r.role)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-950 shadow-xs border border-slate-200/90 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-rose-600' : 'text-slate-500'}`} />
                <span className="hidden md:inline">{r.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Global Utilities & Audio Controls */}
        <div className="flex items-center gap-2">
          {/* Sound Alert Toggle */}
          <button
            id="btn-toggle-audio"
            onClick={() => {
              const next = !audioEnabled;
              soundAlertManager.setEnabled(next);
              onToggleAudio(next);
              if (next) soundAlertManager.playDispatchChime();
            }}
            title={audioEnabled ? 'Alarm Sound: Enabled' : 'Alarm Sound: Muted'}
            className={`flex items-center gap-1.5 rounded-lg border p-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              audioEnabled
                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-xs'
                : 'border-slate-200 bg-slate-100 text-slate-400 hover:text-slate-600'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-4 w-4 text-emerald-600" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline text-[11px]">{audioEnabled ? 'Audio On' : 'Muted'}</span>
          </button>

          {/* Reset Scenario */}
          <button
            id="btn-reset-demo-data"
            onClick={onResetData}
            title="Reset to canonical disaster scenario dataset"
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
