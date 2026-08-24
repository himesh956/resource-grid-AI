import React, { useState } from 'react';
import { UserRole } from '../../types.js';
import {
  HelpCircle,
  X,
  Play,
  CheckCircle,
  Radio,
  BrainCircuit,
  CopyCheck,
  ShieldCheck,
  Truck,
  Building,
  Sparkles
} from 'lucide-react';

interface DemoScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRole: (role: UserRole) => void;
  onTriggerSurge: () => void;
  onResetData: () => void;
}

export const DemoScriptModal: React.FC<DemoScriptModalProps> = ({
  isOpen,
  onClose,
  onSelectRole,
  onTriggerSurge,
  onResetData
}) => {
  const [activeStep, setActiveStep] = useState(1);

  if (!isOpen) return null;

  const steps = [
    {
      step: 1,
      title: 'Phase 1: Hyperlocal Citizen SOS & Audio Alert',
      role: 'CITIZEN' as UserRole,
      icon: Radio,
      badge: 'Citizen Portal',
      description:
        'Switch to Citizen Role. Test the high-urgency SOS form with GPS coordinates, demographic vulnerable counts (kids, elderly, pregnant), water level depth slider, and offline queue resiliency.',
      actionLabel: 'Switch to Citizen View',
      action: () => onSelectRole('CITIZEN'),
      talkingPoints: [
        'GPS auto-captures exact lat/long for precision geolocation.',
        'Offline Queue safely stores SOS locally if cell networks collapse.',
        'Audio alert chimes instantly warn on critical danger levels.'
      ]
    },
    {
      step: 2,
      title: 'Phase 2: Explainable AI Priority Triage (No Black Box)',
      role: 'GOVERNMENT' as UserRole,
      icon: BrainCircuit,
      badge: 'EOC Command Center',
      description:
        'Switch to Government EOC Command. Click on incident RG-2026-00401 to inspect the deterministic explainable priority breakdown (+25 Medical, +24 Vulnerable, +15 Water Level).',
      actionLabel: 'Open EOC Command Center',
      action: () => onSelectRole('GOVERNMENT'),
      talkingPoints: [
        'Deterministic mathematical point scoring guarantees 100% explainability in high-stakes human triage.',
        'Audit-ready: human incident commanders see exactly why an SOS reached 92/100.',
        'Prevents hallucination errors typical of opaque LLM-only classification.'
      ]
    },
    {
      step: 3,
      title: 'Phase 3: Spatio-Temporal Duplicate Clustering (<350m)',
      role: 'GOVERNMENT' as UserRole,
      icon: CopyCheck,
      badge: 'AI Spatial Deduplication',
      description:
        'Examine incident RG-2026-00402. The AI spatial engine automatically detected it was co-located 40m away and clustered it with primary incident RG-2026-00401.',
      actionLabel: 'Inspect Incident Clusters',
      action: () => onSelectRole('GOVERNMENT'),
      talkingPoints: [
        'Haversine distance + Dice coefficient text similarity merges repetitive neighborhood distress calls.',
        'Prevents wasting separate rescue boats on the same rooftop call.',
        'Combines total trapped souls (5 + 4 = 9 souls) for tactical team load planning.'
      ]
    },
    {
      step: 4,
      title: 'Phase 4: Multi-Factor Smart Resource Matching & Dispatch',
      role: 'GOVERNMENT' as UserRole,
      icon: ShieldCheck,
      badge: 'Tactical Team Dispatch',
      description:
        'Click "AI Smart Match & Dispatch" on any pending incident. The engine evaluates distance (ETA), capabilities (Zodiac boats, ALS medical), and active workload to rank optimal rescue teams.',
      actionLabel: 'Dispatch NDRF / SDRF Unit',
      action: () => onSelectRole('GOVERNMENT'),
      talkingPoints: [
        'Ranks candidate units by distance penalty, required capability tags, and idle capacity.',
        '1-Click dispatch broadcasts instant live mission order across the mesh.',
        'Visual tactical route line is drawn dynamically on the Leaflet GIS map.'
      ]
    },
    {
      step: 5,
      title: 'Phase 5: Field Volunteer & Responder Progression',
      role: 'VOLUNTEER' as UserRole,
      icon: Truck,
      badge: 'Field Responder Hub',
      description:
        'Switch to Volunteer Role. Accept incoming emergency dispatches, advance status (Accepted -> En Route -> Arrived -> Completed), and log verified rescued survivor counts.',
      actionLabel: 'Switch to Field Volunteer',
      action: () => onSelectRole('VOLUNTEER'),
      talkingPoints: [
        'Field responders get clear turn-by-turn coordinate guidance.',
        'Real-time GPS telemetry pings report arrival back to the central EOC.',
        'Rescued soul counter automatically updates aggregate command KPIs.'
      ]
    },
    {
      step: 6,
      title: 'Phase 6: NGO Shelter Load-Balancing & SPHERE Predictions',
      role: 'NGO' as UserRole,
      icon: Building,
      badge: 'Humanitarian Logistics',
      description:
        'Switch to NGO Role. Observe Tagore Camp at 93% capacity with automated diversion alerts directing arrivals to Anna Depot. Check SPHERE 3-hour water & food consumption forecasts.',
      actionLabel: 'Open NGO Logistics Hub',
      action: () => onSelectRole('NGO'),
      talkingPoints: [
        'Automated shelter diversion prevents camp stampedes and overcrowding.',
        'SPHERE humanitarian consumption coefficients predict food/water depletion before shortages occur.',
        '1-click inter-camp supply transfer transfers supplies seamlessly.'
      ]
    },
    {
      step: 7,
      title: 'Phase 7: Gemini AI Sitrep & Mass Disaster Surge Simulation',
      role: 'ADMIN' as UserRole,
      icon: Sparkles,
      badge: 'Gemini AI & Live Mesh',
      description:
        'Generate AI Situational Intelligence Reports powered by Gemini 3.7 Flash, and trigger the live Disaster Surge Simulator to test high-volume incident injection.',
      actionLabel: 'Simulate Flash Disaster Surge',
      action: () => onTriggerSurge(),
      talkingPoints: [
        'Gemini 3.7 Flash synthesizes multi-incident telemetry into concise military/EMS directives.',
        'Server-Sent Events (SSE) mesh updates all connected roles in sub-50ms real time.',
        'Built for resilient execution in real-world crisis theaters.'
      ]
    }
  ];

  const current = steps[activeStep - 1];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-950/80 p-2.5 text-cyan-400 border border-cyan-800/60">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100">
                  RescueGrid: 7-Minute Judge & Demo Presentation Guide
                </h2>
                <span className="rounded bg-cyan-950 border border-cyan-700/60 px-2 py-0.5 text-xs font-bold text-cyan-300">
                  SIH 2026 Ready
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Interactive step-by-step walkthrough covering the 7 core pillars of the AI Hyperlocal Disaster Response Network
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Navigation Pill Selector */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
          {steps.map(s => {
            const Icon = s.icon;
            const isCurr = s.step === activeStep;
            return (
              <button
                key={s.step}
                onClick={() => setActiveStep(s.step)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                  isCurr
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>
                  {s.step}. {s.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Step Content */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/80 p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono">
                Step {current.step} of 7 • {current.badge}
              </span>
              <h3 className="text-lg font-bold text-slate-100">{current.title}</h3>
            </div>
            <button
              onClick={() => {
                current.action();
                onClose();
              }}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg hover:from-cyan-500 hover:to-blue-500"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{current.actionLabel}</span>
            </button>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{current.description}</p>

          {/* Key Talking Points for Evaluators */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
              Key Demonstration & Evaluation Points:
            </span>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {current.talkingPoints.map((tp, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-cyan-400 font-mono font-bold">•</span>
                  <span>{tp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onResetData();
                onClose();
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
            >
              Reset Demo Scenario State
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={activeStep === 1}
              onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 disabled:opacity-40"
            >
              Previous Step
            </button>
            <button
              disabled={activeStep === steps.length}
              onClick={() => setActiveStep(prev => Math.min(steps.length, prev + 1))}
              className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500 disabled:opacity-40"
            >
              Next Step ({activeStep + 1})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
