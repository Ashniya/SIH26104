import React, { useState } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  Clock, 
  UserX, 
  UserCheck, 
  ArrowRight, 
  Shield 
} from 'lucide-react';

interface TimelineEvent {
  interval: string;
  speaker: string;
  enrolledComparison: string;
  consistencyScore: number;
  status: 'genuine' | 'substituted' | 'challenge_enforced';
  details: string;
}

export const ContinuousSpeakerMonitoringView: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<'swap' | 'stable'>('swap');

  const swapTimeline: TimelineEvent[] = [
    {
      interval: '00:00 - 00:15',
      speaker: 'Speaker A (Dr. Rajesh Kumar)',
      enrolledComparison: 'Anchor Hash #VP-8491 (Matched 98%)',
      consistencyScore: 98,
      status: 'genuine',
      details: 'Organic micro-tremor and fundamental frequency (F0) match enrolled baseline.'
    },
    {
      interval: '00:15 - 00:30',
      speaker: 'Speaker A (Dr. Rajesh Kumar)',
      enrolledComparison: 'Anchor Hash #VP-8491 (Matched 96%)',
      consistencyScore: 96,
      status: 'genuine',
      details: 'Natural respiratory pauses and consistent formant resonance.'
    },
    {
      interval: '00:30 - 00:45',
      speaker: 'UNAUTHORIZED VOICE SUBSTITUTION',
      enrolledComparison: 'Centroid Deviation >68% (Unenrolled / Synthetic)',
      consistencyScore: 32,
      status: 'substituted',
      details: 'Abrupt shift in acoustic embedding space. Unnatural phase discontinuities detected.'
    },
    {
      interval: '00:45 - 01:00',
      speaker: 'Dynamic Challenge Enforced',
      enrolledComparison: 'Security Intervention Triggered',
      consistencyScore: 0,
      status: 'challenge_enforced',
      details: 'Caller prompted with ephemeral challenge phrase "Blue Mango 47" to prevent session hijacking.'
    }
  ];

  const stableTimeline: TimelineEvent[] = [
    {
      interval: '00:00 - 00:15',
      speaker: 'Speaker A (Dr. Rajesh Kumar)',
      enrolledComparison: 'Anchor Hash #VP-8491 (Matched 98%)',
      consistencyScore: 98,
      status: 'genuine',
      details: 'Initial voiceprint verification confirmed within 1.2% variance.'
    },
    {
      interval: '00:15 - 00:30',
      speaker: 'Speaker A (Dr. Rajesh Kumar)',
      enrolledComparison: 'Anchor Hash #VP-8491 (Matched 97%)',
      consistencyScore: 97,
      status: 'genuine',
      details: 'Stable acoustic trajectory across conversational turns.'
    },
    {
      interval: '00:30 - 00:45',
      speaker: 'Speaker A (Dr. Rajesh Kumar)',
      enrolledComparison: 'Anchor Hash #VP-8491 (Matched 96%)',
      consistencyScore: 96,
      status: 'genuine',
      details: 'Consistent speech cadence and vocal tract resonance.'
    },
    {
      interval: '00:45 - 01:00',
      speaker: 'Speaker A (Dr. Rajesh Kumar)',
      enrolledComparison: 'Anchor Hash #VP-8491 (Matched 97%)',
      consistencyScore: 97,
      status: 'genuine',
      details: 'Session completed cleanly with continuous identity assurance.'
    }
  ];

  const currentTimeline = selectedScenario === 'swap' ? swapTimeline : stableTimeline;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
              CONTINUOUS IDENTITY ASSURANCE
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200 font-mono">
              Session Hijack Prevention
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Continuous Speaker Monitoring</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Continuous verification ensures speaker identity does not change mid-conversation after initial authentication.
          </p>
        </div>

        {/* Scenario Switcher */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSelectedScenario('swap')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition ${
              selectedScenario === 'swap' 
                ? 'bg-slate-900 text-white border-slate-900' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Scenario: Mid-Call Voice Swap
          </button>
          <button
            onClick={() => setSelectedScenario('stable')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition ${
              selectedScenario === 'stable' 
                ? 'bg-slate-900 text-white border-slate-900' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Scenario: Stable Session
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Timeline (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <Activity className="h-4 w-4 text-slate-700" />
              <span>Conversation Timeline & Speaker Consistency</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-400">15s Evaluation Epochs</span>
          </div>

          <div className="space-y-3">
            {currentTimeline.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border text-xs space-y-2 transition ${
                  item.status === 'genuine' ? 'bg-emerald-50/40 border-emerald-200' :
                  item.status === 'substituted' ? 'bg-red-50/70 border-red-200' :
                  'bg-blue-50/60 border-blue-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-slate-500 bg-white/80 px-2 py-0.5 rounded border border-slate-200">
                      {item.interval}
                    </span>
                    <span className={`font-bold text-sm ${
                      item.status === 'genuine' ? 'text-emerald-950' :
                      item.status === 'substituted' ? 'text-red-950' : 'text-blue-950'
                    }`}>
                      {item.speaker}
                    </span>
                  </div>

                  {item.status === 'genuine' && (
                    <span className="font-mono font-bold text-emerald-700 text-xs">
                      {item.consistencyScore}% consistency
                    </span>
                  )}
                  {item.status === 'substituted' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase bg-red-600 text-white">
                      VOICE SWAP DETECTED
                    </span>
                  )}
                  {item.status === 'challenge_enforced' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase bg-blue-600 text-white">
                      INTERVENTION ENFORCED
                    </span>
                  )}
                </div>

                <div className="text-slate-600 text-[11px] font-mono">
                  {item.enrolledComparison}
                </div>
                <div className="text-slate-700 text-[11px] leading-relaxed">
                  {item.details}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Technical Explanation & Enrolled Baseline (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Enrolled Anchor Baseline</h3>
            
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="font-semibold text-slate-800">Dr. Rajesh Kumar (VP Operations)</div>
              <div className="text-slate-500 text-[11px]">Primary Baseline Profile #VP-8491</div>
              <div className="font-mono text-[10px] text-slate-400 break-all bg-white p-1.5 rounded border border-slate-200">
                Hash: a4f89d31e9c20b784f4e7d90a562cb1748264e1d...
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
              <div className="font-medium text-slate-900">How Continuous Monitoring Works:</div>
              <p>
                1. Initial verification authenticates caller against the enrolled acoustic profile hash.
              </p>
              <p>
                2. Continuous rolling 15s acoustic vectors are compared against the initial session centroid.
              </p>
              <p>
                3. If a sudden acoustic shift occurs (e.g. an authentic speaker hands the phone to an AI clone, or a voice filter is activated), a <strong>Voice Mismatch Warning</strong> is generated immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
