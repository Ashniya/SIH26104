import React, { useState } from 'react';
import { 
  ShieldAlert, AlertOctagon, CheckCircle2, ArrowRight, CornerDownRight, 
  DollarSign, PhoneCall, UserCheck, ShieldCheck, Zap, Lock 
} from 'lucide-react';
import { analyzeContextualRisk, ContextualRiskResult } from '../services/api';

export const ContextFraudEngine: React.FC = () => {
  const [transcript, setTranscript] = useState(
    'I am calling on behalf of the CEO. I have changed my phone number due to an emergency meeting. Transfer ₹2 lakh immediately via RTGS to the new vendor account.'
  );
  const [callerClaim, setCallerClaim] = useState('CEO Executive Office');
  const [spoofProbability, setSpoofProbability] = useState(0.92);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ContextualRiskResult | null>({
    intent_risk_score: 0.90,
    impersonation_risk_score: 0.96,
    synthetic_voice_score: 0.92,
    composite_risk_score: 0.95,
    threat_category: 'High-Value Financial Transfer, Executive & Authority Impersonation, Urgent Pretext & Phone Change',
    flagged_phrases: ['transfer ₹2 lakh', 'i have changed my phone number'],
    suggested_action: 'CRITICAL IMPERSONATION ALERT: Synthetic voice requesting sensitive action. Auto-isolate call and freeze transfers.',
    urgency_level: 'Critical',
    explanation: 'Contextual engine evaluated voice clone likelihood (92.0%) with intent analysis (90.0%). Detected patterns: High-Value Financial Transfer, Executive & Authority Impersonation, Urgent Pretext & Phone Change.'
  });

  const runEvaluation = async () => {
    setLoading(true);
    try {
      const res = await analyzeContextualRisk(transcript, spoofProbability, callerClaim);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectScenario = (
    text: string, 
    claim: string, 
    spoofVal: number
  ) => {
    setTranscript(text);
    setCallerClaim(claim);
    setSpoofProbability(spoofVal);
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Differentiator Feature #1 & #6
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
            Rule-Based Intent + AI Correlation
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mt-1">
          Context-Aware Impersonation & Financial Fraud Engine
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Detects not just <em>if</em> audio is synthetic, but <em>why</em> the caller is impersonating an identity (e.g. urgent wire transfers, CEO spoofing, OTP exfiltration).
        </p>
      </div>

      {/* Preset Scenarios */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
          Pre-Loaded Attack Scenarios:
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => handleSelectScenario(
              'I am calling on behalf of the CEO. I have changed my phone number due to an emergency meeting. Transfer ₹2 lakh immediately via RTGS to the new vendor account.',
              'CEO Office',
              0.94
            )}
            className="text-left p-3 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-50 transition text-xs space-y-1"
          >
            <div className="font-bold text-rose-900 flex items-center justify-between">
              <span>CEO ₹2 Lakh Wire Impersonation</span>
              <span className="px-1.5 py-0.5 text-[10px] bg-rose-200 text-rose-800 rounded font-mono">CRITICAL</span>
            </div>
            <p className="text-rose-700/80">Synthetic CEO voice requesting urgent financial RTGS transfer.</p>
          </button>

          <button
            onClick={() => handleSelectScenario(
              'This is Officer Sharma from Cyber Crime Branch. Your bank account is linked to an illegal transaction. Share the OTP you just received to verify your innocence.',
              'Cyber Police Officer',
              0.88
            )}
            className="text-left p-3 rounded-lg border border-amber-200 bg-amber-50/50 hover:bg-amber-50 transition text-xs space-y-1"
          >
            <div className="font-bold text-amber-900 flex items-center justify-between">
              <span>Police / Digital Arrest OTP Scam</span>
              <span className="px-1.5 py-0.5 text-[10px] bg-amber-200 text-amber-800 rounded font-mono">HIGH</span>
            </div>
            <p className="text-amber-700/80">Authority coercion demanding OTP & net-banking credentials.</p>
          </button>

          <button
            onClick={() => handleSelectScenario(
              'Hi team, just checking in for our weekly project standup. Please review the updated design sprint documents on Google Drive.',
              'Product Manager',
              0.04
            )}
            className="text-left p-3 rounded-lg border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 transition text-xs space-y-1"
          >
            <div className="font-bold text-emerald-900 flex items-center justify-between">
              <span>Benign Internal Discussion</span>
              <span className="px-1.5 py-0.5 text-[10px] bg-emerald-200 text-emerald-800 rounded font-mono">SAFE</span>
            </div>
            <p className="text-emerald-700/80">Normal business call with zero financial or authority coercion.</p>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Input (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Transcript & Caller Simulation</h3>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Caller Claimed Identity / Role:
            </label>
            <input
              type="text"
              value={callerClaim}
              onChange={(e) => setCallerClaim(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-700">
                Correlated Synthetic Voice Probability:
              </label>
              <span className="text-xs font-mono font-bold text-slate-900">
                {(spoofProbability * 100).toFixed(0)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={spoofProbability}
              onChange={(e) => setSpoofProbability(parseFloat(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Call Transcript / Extracted Speech Text:
            </label>
            <textarea
              rows={4}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              className="w-full p-3 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed font-sans"
            />
          </div>

          <button
            onClick={runEvaluation}
            disabled={loading}
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center justify-center space-x-2"
          >
            <Zap className="h-4 w-4 text-emerald-400" />
            <span>{loading ? 'Evaluating Risk Matrix...' : 'Run Context-Aware Risk Analysis'}</span>
          </button>
        </div>

        {/* Right Output (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <ShieldAlert className="h-4 w-4 text-slate-700" />
              <span>Fraud Risk Evaluation & Actionable Protocol</span>
            </h3>
            {result && (
              <span className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                result.urgency_level === 'Critical' ? 'bg-rose-100 text-rose-800' :
                result.urgency_level === 'High' ? 'bg-amber-100 text-amber-800' :
                'bg-emerald-100 text-emerald-800'
              }`}>
                {result.urgency_level} Urgency
              </span>
            )}
          </div>

          {result && (
            <div className="space-y-4">
              {/* Composite Score Gauge */}
              <div className="p-4 rounded-xl border bg-slate-50 border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    Composite Impersonation Risk Score:
                  </span>
                  <span className="text-lg font-bold font-mono text-slate-900">
                    {(result.composite_risk_score * 100).toFixed(0)} / 100
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full ${
                      result.composite_risk_score > 0.7 ? 'bg-rose-500' :
                      result.composite_risk_score > 0.4 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${result.composite_risk_score * 100}%` }}
                  ></div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-200/60 text-xs">
                  <div>
                    <span className="text-slate-500">Synthetic Voice:</span>{' '}
                    <strong className="text-slate-800 font-mono">{(spoofProbability * 100).toFixed(0)}%</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Intent Maliciousness:</span>{' '}
                    <strong className="text-slate-800 font-mono">{(result.intent_risk_score * 100).toFixed(0)}%</strong>
                  </div>
                </div>
              </div>

              {/* Action Recommendation */}
              <div className="bg-slate-900 text-white p-4 rounded-xl space-y-1.5 shadow-xs">
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-emerald-400">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Enforced Security Action:</span>
                </div>
                <p className="text-xs text-slate-200 font-medium leading-relaxed">
                  {result.suggested_action}
                </p>
              </div>

              {/* Flagged Phrases */}
              {result.flagged_phrases.length > 0 && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1.5">
                    Flagged Sensitive Phrases:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {result.flagged_phrases.map((phrase, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-mono"
                      >
                        "{phrase}"
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Threat Category */}
              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                <strong className="text-slate-800">Threat Category:</strong> {result.threat_category}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
