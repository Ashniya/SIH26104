import React from 'react';
import { 
  Radio, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  ArrowUpRight, 
  Clock, 
  Shield, 
  ExternalLink 
} from 'lucide-react';
import { SessionRecord, SecurityAlert } from '../services/sessionStore';

interface DashboardViewProps {
  sessions: SessionRecord[];
  alerts: SecurityAlert[];
  onNavigate: (tabId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ sessions, alerts, onNavigate }) => {
  const totalSessions = sessions.length;
  const suspiciousSessions = sessions.filter(s => s.classification === 'synthetic' || s.impersonationRisk > 0.5).length;
  const verifiedSpeakers = sessions.filter(s => s.speakerIdentityStatus === 'Matched').length;
  const highRiskAttempts = sessions.filter(s => s.impersonationRisk > 0.7).length;

  const genuineCount = totalSessions - suspiciousSessions;
  const genuinePercent = totalSessions > 0 ? Math.round((genuineCount / totalSessions) * 100) : 100;
  const suspiciousPercent = 100 - genuinePercent;

  return (
    <div className="space-y-6">
      {/* Top Banner with Clean Action */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
              SECURITY OPERATIONS CENTER
            </span>
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Shield Operational</span>
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Real-Time Voice Impersonation Defense</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitoring live telephony and multimodal streams for zero-day voice clones, mid-call speaker swaps, and financial fraud.
          </p>
        </div>

        <button
          onClick={() => onNavigate('live-detection')}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition"
        >
          <Radio className="h-4 w-4 text-blue-400" />
          <span>Start Live Detection</span>
        </button>
      </div>

      {/* KPI Metrics: 4 Simple Clean Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between">
            <span>Sessions Analysed</span>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-950 mt-1">{totalSessions}</div>
          <div className="text-[11px] text-slate-400 flex items-center space-x-1 pt-1">
            <span className="text-emerald-600 font-medium">100% evaluated</span>
            <span>in sub-80ms</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between">
            <span>Suspicious Voice Detections</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-1">{suspiciousSessions}</div>
          <div className="text-[11px] text-slate-400 pt-1">
            {suspiciousPercent}% synthetic artifact rate
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between">
            <span>Verified Speakers</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-950 mt-1">{verifiedSpeakers}</div>
          <div className="text-[11px] text-slate-400 pt-1">
            Biometric hash match confirmed
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between">
            <span>High-Risk Impersonations</span>
            <ShieldAlert className="h-4 w-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-red-600 mt-1">{highRiskAttempts}</div>
          <div className="text-[11px] text-slate-400 pt-1">
            Pretext & financial coercion flagged
          </div>
        </div>
      </div>

      {/* Middle Row: Risk Distribution & Active Threats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Risk Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">Session Risk Distribution</h3>
            <span className="text-[10px] font-mono text-slate-400">Total: {totalSessions}</span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Genuine Biological Speech ({genuineCount})</span>
                <span className="font-mono font-medium">{genuinePercent}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${genuinePercent}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Synthetic Clones & Deepfakes ({suspiciousSessions})</span>
                <span className="font-mono font-medium">{suspiciousPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-red-500 h-full rounded-full" style={{ width: `${suspiciousPercent}%` }}></div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 space-y-2">
            <div className="flex items-center justify-between">
              <span>Average Chunk Latency:</span>
              <strong className="text-slate-800 font-mono">68 ms</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Telemetry Target:</span>
              <strong className="text-slate-800 font-mono">Sub-500ms SIH Standard</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Zero-Biometrics Ledger:</span>
              <strong className="text-emerald-600 font-medium">Sepolia Anchored</strong>
            </div>
          </div>
        </div>

        {/* Right: Security Alerts Queue (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">Recent Security Alerts</h3>
            <button
              onClick={() => onNavigate('security-alerts')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>View all ({alerts.length})</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {alerts.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                      alert.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                      alert.severity === 'High' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-200 text-slate-800'
                    }`}>
                      {alert.severity}
                    </span>
                    <span className="font-semibold text-slate-900 truncate">{alert.title}</span>
                  </div>
                  <p className="text-slate-600 text-[11px] line-clamp-1">{alert.detectionReason}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-[10px] text-slate-400 block">
                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 mt-1 block">
                    {alert.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Detection Activity Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Recent Session Activity</h3>
            <p className="text-xs text-slate-500">Live feed of processed voice calls and multimodal streams</p>
          </div>
          <button
            onClick={() => onNavigate('detection-history')}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>Full History</span>
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-medium">
                <th className="py-2.5 px-3">Session ID</th>
                <th className="py-2.5 px-3">Type & Source</th>
                <th className="py-2.5 px-3">Verdict</th>
                <th className="py-2.5 px-3">Synthetic Prob</th>
                <th className="py-2.5 px-3">Impersonation Risk</th>
                <th className="py-2.5 px-3">Speaker Identity</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.slice(0, 4).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{s.id}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-slate-800">{s.sessionType}</div>
                    <div className="text-[10px] text-slate-400">{s.source}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                      s.classification === 'synthetic' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {s.classification}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-medium">
                    {(s.syntheticProbability * 100).toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                    {(s.impersonationRisk * 100).toFixed(0)}%
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[11px] font-medium ${
                      s.speakerIdentityStatus === 'Matched' ? 'text-emerald-700' :
                      s.speakerIdentityStatus === 'Voice Mismatch' ? 'text-red-700 font-semibold' : 'text-slate-500'
                    }`}>
                      {s.speakerIdentityStatus}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
