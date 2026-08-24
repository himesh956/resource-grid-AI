import React from 'react';
import { PriorityFactor, PriorityClassification } from '../../types.js';
import { ShieldAlert, Info, Sparkles, CheckCircle2 } from 'lucide-react';
import { Badge } from '../ui/Badge.js';

interface PriorityScoreBreakdownProps {
  score: number;
  classification: PriorityClassification;
  factors: PriorityFactor[];
  compact?: boolean;
}

export const PriorityScoreBreakdown: React.FC<PriorityScoreBreakdownProps> = ({
  score,
  classification,
  factors,
  compact = false
}) => {
  const getBadgeVariant = () => {
    switch (classification) {
      case 'CRITICAL':
        return 'critical';
      case 'HIGH':
        return 'warning';
      case 'MEDIUM':
        return 'info';
      case 'LOW':
      default:
        return 'success';
    }
  };

  const getScoreBarColor = () => {
    if (score >= 80) return 'bg-rose-600';
    if (score >= 60) return 'bg-amber-500';
    if (score >= 35) return 'bg-sky-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Explainable AI Triage Index
          </span>
        </div>
        <Badge variant={getBadgeVariant()} size="md">
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>{classification} ({score}/100)</span>
        </Badge>
      </div>

      {/* Score Progress Bar */}
      <div className="space-y-1.5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full transition-all duration-500 rounded-full ${getScoreBarColor()}`}
            style={{ width: `${score}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-medium text-slate-500">
          <span>0 (Low)</span>
          <span>35 (Medium)</span>
          <span>60 (High)</span>
          <span>80+ (Critical Triage)</span>
        </div>
      </div>

      {/* Factor Breakdown */}
      {!compact && factors && factors.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-slate-400" />
            Deterministic Factor Weights
          </div>
          <div className="space-y-1.5">
            {factors.map((f, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-2 rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-xs shadow-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{f.factor}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">{f.explanation}</p>
                </div>
                <span className="text-xs font-bold font-mono text-amber-700 bg-amber-50 border border-amber-200/80 px-1.5 py-0.5 rounded shrink-0">
                  +{f.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
