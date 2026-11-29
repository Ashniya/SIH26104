import React, { useState, useEffect } from 'react';
import { 
  KeyRound, ShieldCheck, UserCheck, AlertCircle, RefreshCw, 
  CheckCircle2, Clock, Volume2, Shield, Activity, Fingerprint 
} from 'lucide-react';
import { generateChallengePhrase, verifyChallengePhrase, ChallengeData, ChallengeVerifyResult } from '../services/api';

export const SpeakerChallengeView: React.FC = () => {
  const [challenge, setChallenge] = useState<ChallengeData>({
    challenge_id: 'ch-8419',
    phrase: 'Silver Falcon 82',
    expires_in_seconds: 60,
    created_at: new Date().toISOString()
  });
  const [spokenText, setSpokenText] = useState('Silver Falcon 82');
  const [loading, setLoading] = useState(false);
  const [verifyResult, setVerifyResult] = useState<ChallengeVerifyResult | null>({
    verified: true,
    phrase_accuracy: 1.0,
    acoustic_match_score: 0.94,
    synthetic_probability: 0.05,
    liveness_confirmed: true,
    status_message: "Challenge phrase 'Silver Falcon 82' confirmed. Voice acoustics match enrolled identity (94.0% confidence)."
  });

  // Simulated timeline of mid-call speaker consistency
  const timelineSegments = [
    { time: '00:00 - 00:15', speaker: 'Speaker A (Dr. Rajesh Kumar)', status: 'genuine', score: 98 },
    { time: '00:15 - 00:30', speaker: 'Speaker A (Dr. Rajesh Kumar)', status: 'genuine', score: 96 },
    { time: '00:30 - 00:45', speaker: 'VOICE SWAP DETECTED (Cloned Profile)', status: 'substituted', score: 32 },
    { time: '00:45 - 01:00', speaker: 'Challenge Phrase Enforced', status: 'challenge', score: 0 },
  ];

  const handleNewChallenge = async () => {
    setLoading(true);
    try {
      const data = await generateChallengePhrase();
      setChallenge(data);
      setSpokenText(data.phrase); // Default fill for demo
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    try {
      const res = await verifyChallengePhrase(challenge.challenge_id, spokenText);
      setVerifyResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Differentiator Feature #2 & #4
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
            Continuous Identity + Dynamic Challenge
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mt-1">
          Continuous Speaker Monitoring & Active Challenge Verification
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Guarantees the speaker doesn't change mid-call, and triggers an unpredictable challenge phrase when suspicious voice artifacts arise.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Continuous Monitoring Timeline (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <Activity className="h-4 w-4 text-slate-700" />
              <span>Continuous Call Speaker Consistency</span>
            </h3>
            <span className="text-[11px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Live Tracker
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Voice identity is constantly monitored throughout the conversation to prevent mid-call voice injection or speaker substitution attacks.
          </p>

          <div className="space-y-2.5">
            {timelineSegments.map((seg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                  seg.status === 'genuine' ? 'bg-emerald-50/40 border-emerald-200' :
                  seg.status === 'substituted' ? 'bg-rose-50/60 border-rose-200 animate-pulse' :
                  'bg-blue-50/50 border-blue-200'
                }`}
              >
                <div>
                  <div className="font-mono text-[11px] text-slate-500">{seg.time}</div>
                  <div className={`font-semibold mt-0.5 ${
                    seg.status === 'genuine' ? 'text-emerald-900' :
                    seg.status === 'substituted' ? 'text-rose-900' : 'text-blue-900'
                  }`}>
                    {seg.speaker}
                  </div>
                </div>

                <div className="text-right">
                  {seg.status === 'genuine' && (
                    <span className="text-xs font-mono font-bold text-emerald-700">{seg.score}% match</span>
                  )}
                  {seg.status === 'substituted' && (
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                      SWAP DETECTED
                    </span>
                  )}
                  {seg.status === 'challenge' && (
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                      INTERVENE
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1">
            <div className="flex items-center space-x-1.5 text-slate-700 font-semibold">
              <Fingerprint className="h-3.5 w-3.5 text-slate-500" />
              <span>Enrolled Voice Anchor:</span>
            </div>
            <div className="text-slate-600 font-medium">Dr. Rajesh Kumar (Authorized Signatory)</div>
            <div className="font-mono text-[10px] text-slate-400 break-all">
              Anchor Hash: a4f89d31e9c20b784f4e7d90a562cb1748264e1...
            </div>
            <div className="text-[10px] text-emerald-600 mt-1 font-medium">
              ✓ Zero raw biometric audio stored on disk or chain.
            </div>
          </div>
        </div>

        {/* Right Column: Active Challenge Phrase Verification (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
                <KeyRound className="h-4 w-4 text-slate-700" />
                <span>Active Dynamic Challenge Verification</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Generates a zero-replay unpredictable phrase to verify human speaker identity.
              </p>
            </div>

            <button
              onClick={handleNewChallenge}
              disabled={loading}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Generate New Phrase</span>
            </button>
          </div>

          {/* Large Challenge Phrase Display */}
          <div className="bg-slate-900 text-white rounded-xl p-6 text-center space-y-2 shadow-sm">
            <span className="text-[11px] font-mono tracking-widest text-slate-400 uppercase">
              SPEAK THIS EPHEMERAL CHALLENGE PHRASE
            </span>
            <div className="text-3xl font-extrabold tracking-wide font-mono text-emerald-400">
              "{challenge.phrase}"
            </div>
            <div className="flex items-center justify-center space-x-2 text-xs text-slate-300 pt-1">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>Expires in: <strong>{challenge.expires_in_seconds}s</strong></span>
              <span>•</span>
              <span>ID: <code className="font-mono text-slate-400">{challenge.challenge_id}</code></span>
            </div>
          </div>

          {/* Test Input / Verification */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Simulated Spoken Audio Response (Speech-to-Text / Audio stream):
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={spokenText}
                onChange={(e) => setSpokenText(e.target.value)}
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                placeholder="Type or speak the phrase..."
              />
              <button
                onClick={handleVerify}
                disabled={loading}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center space-x-1.5"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Verify Speaker</span>
              </button>
            </div>
          </div>

          {/* Verification Result Card */}
          {verifyResult && (
            <div className={`p-4 rounded-xl border text-xs space-y-3 ${
              verifyResult.verified ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/70 border-rose-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {verifyResult.verified ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-rose-600" />
                  )}
                  <span className="font-bold text-sm text-slate-900">
                    {verifyResult.verified ? 'Identity Authenticated' : 'Verification Denied'}
                  </span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                  verifyResult.verified ? 'bg-emerald-200 text-emerald-800' : 'bg-rose-200 text-rose-800'
                }`}>
                  {verifyResult.verified ? 'PASS' : 'FAIL'}
                </span>
              </div>

              <p className="text-slate-700 leading-relaxed font-medium">
                {verifyResult.status_message}
              </p>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/50">
                <div className="bg-white/80 p-2 rounded-lg border border-slate-200/60">
                  <div className="text-[11px] text-slate-500">Phrase Match</div>
                  <div className="text-xs font-bold font-mono text-slate-900">
                    {(verifyResult.phrase_accuracy * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-slate-200/60">
                  <div className="text-[11px] text-slate-500">Acoustic Score</div>
                  <div className="text-xs font-bold font-mono text-slate-900">
                    {(verifyResult.acoustic_match_score * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-slate-200/60">
                  <div className="text-[11px] text-slate-500">Synthetic Risk</div>
                  <div className="text-xs font-bold font-mono text-slate-900">
                    {(verifyResult.synthetic_probability * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
