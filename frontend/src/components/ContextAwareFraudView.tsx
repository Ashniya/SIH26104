import React, { useState } from 'react';
import { 
  ShieldAlert, 
  AlertOctagon, 
  CheckCircle2, 
  DollarSign, 
  Key, 
  UserX, 
  ShieldCheck, 
  FileWarning, 
  Zap, 
  Lock, 
  Info 
} from 'lucide-react';
import { analyzeContextualRisk, ContextualRiskResult } from '../services/api';
import { sessionStore } from '../services/sessionStore';

export const ContextAwareFraudView: React.FC = () => {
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
    threat_category: 'High-Value Financial Transfer, Executive Impersonation, Urgent Pretext',
    flagged_phrases: ['transfer ₹2 lakh', 'i have changed my phone number', 'on behalf of the ceo'],
    suggested_action: 'RECOMMENDED ACTION: Verify identity out-of-band via dynamic challenge phrase. Pause transaction sign-off.',
    urgency_level: 'Critical',
    explanation: 'Contextual engine correlated high synthetic voice probability (92.0%) with high-risk financial transfer intent and executive authority pretext.'
  });

  const runEvaluation = async () => {
    setLoading(true);
    try {
      const res = await analyzeContextualRisk(transcript, spoofProbability, callerClaim);
      setResult(res);

      if (res.composite_risk_score > 0.5) {
        sessionStore.addSession({
          id: `SES-${Math.floor(94830 + Math.random() * 1000)}`,
          timestamp: new Date().toISOString(),
          sessionType: 'VoIP Telephony',
          source: `Pretext: ${callerClaim}`,
          syntheticProbability: spoofProbability,
          impersonationRisk: res.composite_risk_score,
          classification: spoofProbability >= 0.5 ? 'synthetic' : 'genuine',
          speakerIdentityStatus: 'Voice Mismatch',
          threatCategory: res.threat_category,
          status: 'Suspicious',
          blockchainHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join(''),
          latencyMs: 72,
          explanation: res.explanation
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectScenario = (text: string, claim: string, spoofVal: number) => {
    setTranscript(text);
    setCallerClaim(claim);
    setSpoofProbability(spoofVal);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
              STRATEGIC DIFFERENTIATOR
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-red-50 text-red-700 border border-red-200 font-mono">
              Intent + Acoustics Correlation
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Context-Aware Fraud & Coercion Detection</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Combines acoustic synthetic voice probability with transcript keyword analysis for financial exfiltration and authority coercion.
          </p>
        </div>
      </div>

      {/* Preset Scenarios */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono block">
          Preset Real-World Attack Pretexts:
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => handleSelectScenario(
              'I am calling on behalf of the CEO. I have changed my phone number due to an emergency meeting. Transfer ₹2 lakh immediately via RTGS to the new vendor account.',
              'CEO Executive Office',
              0.94
            )}
            className="text-left p-3.5 rounded-lg border border-red-200 bg-red-50/40 hover:bg-red-50 transition text-xs space-y-1.5"
          >
            <div className="font-bold text-red-950 flex items-center justify-between">
              <span>Executive ₹2 Lakh Wire Pretext</span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-red-200 text-red-800 rounded">CRITICAL</span>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Synthetic CEO voice demanding immediate financial fund transfer without dual approval.
            </p>
          </button>

          <button
            onClick={() => handleSelectScenario(
              'This is Officer Sharma from Cyber Crime Department. Your bank account has been flagged for money laundering. Read out the OTP on your phone immediately.',
              'Cyber Police Officer',
              0.88
            )}
            className="text-left p-3.5 rounded-lg border border-amber-200 bg-amber-50/40 hover:bg-amber-50 transition text-xs space-y-1.5"
          >
            <div className="font-bold text-amber-950 flex items-center justify-between">
              <span>Digital Arrest / Police OTP Pretext</span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-amber-200 text-amber-800 rounded">HIGH</span>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Authority coercion claiming criminal inquiry to harvest OTP and net-banking credentials.
            </p>
          </button>

          <button
            onClick={() => handleSelectScenario(
              'Good morning team, let us review the sprint retrospective points and the upcoming product release schedule on the shared dashboard.',
              'Engineering Manager',
              0.04
            )}
            className="text-left p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 transition text-xs space-y-1.5"
          >
            <div className="font-bold text-emerald-950 flex items-center justify-between">
              <span>Routine Operational Sync</span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-emerald-200 text-emerald-800 rounded">SAFE</span>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Benign team discussion with authentic speech acoustics and zero sensitive coercion.
            </p>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Configuration (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Transcript & Parameter Configuration</h3>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Claimed Caller Role / Identity:</label>
            <input
              type="text"
              value={callerClaim}
              onChange={(e) => setCallerClaim(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-700">Synthetic Voice Probability Input:</label>
              <span className="font-mono text-xs font-bold text-slate-900">{(spoofProbability * 100).toFixed(0)}%</span>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Spoken Conversation Transcript:</label>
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
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition"
          >
            {loading ? 'Evaluating Contextual Intent Matrix...' : 'Run Context-Aware Evaluation'}
          </button>
        </div>

        {/* Right: Risk Assessment & Policy (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <ShieldAlert className="h-4 w-4 text-slate-700" />
              <span>Composite Risk Assessment</span>
            </h3>
            {result && (
              <span className={`text-[10px] font-bold font-mono uppercase px-2 py-0.5 rounded ${
                result.urgency_level === 'Critical' ? 'bg-red-100 text-red-800' :
                result.urgency_level === 'High' ? 'bg-amber-100 text-amber-800' :
                'bg-emerald-100 text-emerald-800'
              }`}>
                {result.urgency_level} Urgency
              </span>
            )}
          </div>

          {result && (
            <div className="space-y-4">
              {/* Composite Score */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Overall Impersonation Risk Score:</span>
                  <span className="text-xl font-bold font-mono text-slate-950">
                    {(result.composite_risk_score * 100).toFixed(0)} / 100
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      result.composite_risk_score > 0.7 ? 'bg-red-500' :
                      result.composite_risk_score > 0.4 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${result.composite_risk_score * 100}%` }}
                  ></div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 text-xs">
                  <div>
                    <span className="text-slate-500">Synthetic Voice:</span>{' '}
                    <strong className="text-slate-900 font-mono">{(spoofProbability * 100).toFixed(0)}%</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Malicious Intent:</span>{' '}
                    <strong className="text-slate-900 font-mono">{(result.intent_risk_score * 100).toFixed(0)}%</strong>
                  </div>
                </div>
              </div>

              {/* Actionable Recommendation */}
              <div className="p-4 rounded-xl bg-slate-900 text-white space-y-1.5 shadow-xs">
                <div className="text-blue-400 font-semibold text-xs flex items-center space-x-1.5">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Enforced Security Policy:</span>
                </div>
                <p className="text-slate-200 text-xs leading-relaxed font-medium">
                  {result.suggested_action}
                </p>
              </div>

              {/* Flagged Sensitive Phrases */}
              {result.flagged_phrases.length > 0 && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono block mb-1.5">
                    Flagged Suspicious Phrases:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {result.flagged_phrases.map((phrase, idx) => (
                      <span key={idx} className="px-2 py-1 rounded bg-red-50 border border-red-200 text-red-800 text-[11px] font-mono">
                        "{phrase}"
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Category */}
              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                <strong className="text-slate-800">Threat Taxonomy:</strong> {result.threat_category}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
