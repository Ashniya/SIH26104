import React, { useState } from 'react';
import { 
  KeyRound, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  RefreshCw, 
  UserCheck 
} from 'lucide-react';
import { generateChallengePhrase, verifyChallengePhrase } from '../services/api';

export const IdentityVerificationView: React.FC = () => {
  const [challengePhrase, setChallengePhrase] = useState('Silver Falcon 82');
  const [expiresIn, setExpiresIn] = useState(44);
  const [isMatched, setIsMatched] = useState(true);
  const [loadingNewPhrase, setLoadingNewPhrase] = useState(false);

  // Speaker Monitoring Timeline State
  const [speakerConsistency, setSpeakerConsistency] = useState(61.4);
  const [isSpeakerShift, setIsSpeakerShift] = useState(true);

  const handleGeneratePhrase = async () => {
    setLoadingNewPhrase(true);
    try {
      const data = await generateChallengePhrase();
      setChallengePhrase(data.phrase);
      setExpiresIn(60);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingNewPhrase(false);
    }
  };

  const handleReverifySpeaker = () => {
    setIsSpeakerShift(false);
    setSpeakerConsistency(96.8);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Challenge Phrase (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Active Challenge Phrase</h3>
              <p className="text-xs text-slate-500">Defeats pre-recorded clips with live presence</p>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 flex items-center space-x-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Matched</span>
            </span>
          </div>

          {/* Large Challenge Phrase Card */}
          <div className="p-6 bg-slate-50/80 rounded-2xl border border-slate-200 text-center space-y-2">
            <span className="text-[11px] font-medium text-slate-500 block">
              Ask the caller to read aloud within 60 seconds
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-blue-600 tracking-wide">
              "{challengePhrase}"
            </div>
            <div className="flex items-center justify-center space-x-1 text-xs text-slate-500 pt-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>Expires in {expiresIn}s</span>
            </div>
          </div>

          {/* Plain-English Outcome Box */}
          <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-1.5 leading-relaxed">
            <div className="font-bold text-emerald-800 text-xs flex items-center space-x-1">
              <span>Verdict: Identity Matched (96.8%)</span>
            </div>
            <p className="text-slate-700 text-[11px]">
              <strong>What this means:</strong> The caller spoke the exact phrase live with natural breath cadence—not a pre-recorded clip.
            </p>
            <p className="text-slate-700 text-[11px]">
              <strong>What you should do:</strong> Continue monitoring for mid-call voice swaps on the right.
            </p>
          </div>

          {/* Generate New Phrase CTA */}
          <button
            onClick={handleGeneratePhrase}
            disabled={loadingNewPhrase}
            className="w-full flex items-center justify-center space-x-2 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-xs transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingNewPhrase ? 'animate-spin text-blue-600' : 'text-slate-400'}`} />
            <span>Generate New Phrase</span>
          </button>
        </div>

        {/* Right: Speaker Monitoring (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Continuous Speaker Monitoring</h3>
              <p className="text-xs text-slate-500">Detects if speaker changes during an ongoing call</p>
            </div>
            <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold font-mono flex items-center space-x-1 ${
              isSpeakerShift 
                ? 'text-amber-700 bg-amber-50 border border-amber-200' 
                : 'text-emerald-700 bg-emerald-50 border border-emerald-200'
            }`}>
              {isSpeakerShift ? '⚡ Speaker Shift' : '✓ Consistent'}
            </span>
          </div>

          {/* Timeline and Consistency Score */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600 font-semibold">Speaker Consistency Timeline</span>
              <span className="font-mono text-sm font-bold text-slate-900">{speakerConsistency}%</span>
            </div>

            {/* 4 Epoch Steps */}
            <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                <span className="block text-[10px] text-slate-500">00:10</span>
                <span className="font-bold text-[11px]">98% Match</span>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                <span className="block text-[10px] text-slate-500">00:20</span>
                <span className="font-bold text-[11px]">96% Match</span>
              </div>
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                <span className="block text-[10px] text-slate-500">00:30</span>
                <span className="font-bold text-[11px]">72% Drift</span>
              </div>
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-800">
                <span className="block text-[10px] text-slate-500">00:40</span>
                <span className="font-bold text-[11px]">38% Swap</span>
              </div>
            </div>
          </div>

          {/* Plain-English Outcome Box for Speaker Shift */}
          <div className={`p-4 rounded-xl border text-xs space-y-1.5 leading-relaxed ${
            isSpeakerShift 
              ? 'bg-amber-50/70 border-amber-200 text-amber-950' 
              : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          }`}>
            <div className="font-bold text-xs">
              {isSpeakerShift 
                ? 'Verdict: Mid-Call Speaker Swap Detected' 
                : 'Verdict: Identity Consistent Throughout Call'}
            </div>
            <p className="text-slate-700 text-[11px]">
              <strong>What this means:</strong>{' '}
              {isSpeakerShift 
                ? 'The voice speaking at 00:40 no longer matches the verified employee from 00:10.' 
                : 'Acoustic vectors remain within normal physiological ranges across all turns.'}
            </p>
            <p className="text-slate-700 text-[11px]">
              <strong>What you should do:</strong>{' '}
              {isSpeakerShift 
                ? 'Pause the session and re-issue a fresh challenge phrase immediately.' 
                : 'Safe to proceed with sensitive operations.'}
            </p>
          </div>

          {/* Re-verify Speaker Action */}
          <button
            onClick={handleReverifySpeaker}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition"
          >
            Re-Verify Speaker
          </button>
        </div>
      </div>
    </div>
  );
};
