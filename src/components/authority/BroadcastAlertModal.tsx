import React, { useState } from 'react';
import { Sparkles, X, Send, ShieldAlert } from 'lucide-react';
import { soundAlertManager } from '../../utils/soundAlert.js';
import { Button } from '../ui/Button.js';
import { Badge } from '../ui/Badge.js';

interface BroadcastAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBroadcast: (payload: any) => Promise<any>;
}

export const BroadcastAlertModal: React.FC<BroadcastAlertModalProps> = ({
  isOpen,
  onClose,
  onBroadcast
}) => {
  const [title, setTitle] = useState('RED ALERT: Flash Inundation Warning for Adyar Sector 4');
  const [message, setMessage] = useState(
    'Adyar river sluice gates opened by 4000 cusecs. Low-lying residents must evacuate to Anna Community Hall Depot immediately. Emergency rescue boats deployed on VHF Channel 16.'
  );
  const [severity, setSeverity] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM'>('CRITICAL');
  const [targetAudience, setTargetAudience] = useState('ALL_CITIZENS');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);

  if (!isOpen) return null;

  const handleAiDraft = async () => {
    setGeneratingAi(true);
    try {
      const res = await fetch('/api/ai/draft-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hazard: 'Flash Flood & River Gate Opening',
          sector: 'Adyar Sector 4 Inundation Basin'
        })
      });
      const data = await res.json();
      if (data.message) {
        setMessage(data.message);
      }
    } catch {
      // Ignored
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcasting(true);
    try {
      await onBroadcast({
        title,
        message,
        severity,
        targetAudience,
        zoneId: 'zone-adyar-sec4'
      });
      soundAlertManager.playCriticalAlarm();
      onClose();
    } catch {
      // Error
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-rose-50 p-2 text-rose-600 border border-rose-100">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Compose & Transmit Red Alert Broadcast
              </h3>
              <p className="text-xs text-slate-500">
                Transmits instant emergency push notification to citizen portals and mesh relays
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-700 font-bold uppercase tracking-wide mb-1">
              Broadcast Headline Title
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 font-semibold focus:border-rose-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold uppercase tracking-wide mb-1">
                Alert Severity Level
              </label>
              <select
                value={severity}
                onChange={e => setSeverity(e.target.value as any)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-slate-800"
              >
                <option value="CRITICAL">CRITICAL RED ALERT</option>
                <option value="HIGH">HIGH WARNING</option>
                <option value="MEDIUM">MEDIUM ADVISORY</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold uppercase tracking-wide mb-1">
                Target Relay Audience
              </label>
              <select
                value={targetAudience}
                onChange={e => setTargetAudience(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-slate-800"
              >
                <option value="ALL_CITIZENS">All Sector Citizens & Mesh</option>
                <option value="VOLUNTEERS_ONLY">Field Volunteer Responders Only</option>
                <option value="NGOS_ONLY">NGO Logistics Centers Only</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-slate-700 font-bold uppercase tracking-wide">
                Alert Warning Body Content
              </label>
              <button
                type="button"
                onClick={handleAiDraft}
                disabled={generatingAi}
                className="flex items-center gap-1 text-[11px] font-bold text-violet-600 hover:text-violet-700 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                <span>{generatingAi ? 'Drafting with Gemini AI...' : 'Optimize Text with Gemini AI'}</span>
              </button>
            </div>
            <textarea
              rows={4}
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-800 focus:border-rose-500 focus:outline-none leading-relaxed"
              required
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="md"
              icon={Send}
              loading={broadcasting}
            >
              Transmit Red Alert
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
