import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  FileText, 
  X, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Calendar 
} from 'lucide-react';
import { SessionRecord } from '../services/sessionStore';

interface DetectionHistoryViewProps {
  sessions: SessionRecord[];
  initialSelectedSessionId?: string | null;
}

export const DetectionHistoryView: React.FC<DetectionHistoryViewProps> = ({ 
  sessions, 
  initialSelectedSessionId 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerdict, setFilterVerdict] = useState<string>('All');
  const [selectedSession, setSelectedSession] = useState<SessionRecord | null>(() => {
    if (initialSelectedSessionId) {
      return sessions.find(s => s.id === initialSelectedSessionId) || null;
    }
    return null;
  });

  const filteredSessions = sessions.filter(s => {
    if (filterVerdict !== 'All' && s.classification !== filterVerdict) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        s.id.toLowerCase().includes(q) ||
        s.source.toLowerCase().includes(q) ||
        (s.speakerName && s.speakerName.toLowerCase().includes(q)) ||
        (s.threatCategory && s.threatCategory.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
              AUDIT ARCHIVE
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 font-mono">
              {sessions.length} Sessions Logged
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Detection Session History</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Full audit log of processed telephony streams, uploaded recordings, and verified speaker identity events.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by session ID, source, or speaker..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-slate-500">Verdict:</span>
          <select
            value={filterVerdict}
            onChange={(e) => setFilterVerdict(e.target.value)}
            className="px-2.5 py-2 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900 text-xs"
          >
            <option value="All">All Verdicts</option>
            <option value="genuine">Genuine Biological</option>
            <option value="synthetic">Synthetic / Cloned</option>
          </select>
        </div>
      </div>

      {/* Main Table View */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-medium">
                <th className="py-2.5 px-3">Session ID</th>
                <th className="py-2.5 px-3">Date & Time</th>
                <th className="py-2.5 px-3">Type & Source</th>
                <th className="py-2.5 px-3">Classification</th>
                <th className="py-2.5 px-3">Synthetic Prob</th>
                <th className="py-2.5 px-3">Impersonation Risk</th>
                <th className="py-2.5 px-3">Speaker Identity</th>
                <th className="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSessions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition cursor-pointer" onClick={() => setSelectedSession(s)}>
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{s.id}</td>
                  <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                    {new Date(s.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{s.sessionType}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{s.source}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                      s.classification === 'synthetic' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {s.classification}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-medium">
                    {(s.syntheticProbability * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">
                    {(s.impersonationRisk * 100).toFixed(0)}%
                  </td>
                  <td className="py-3 px-3">
                    <span className={`text-[11px] font-medium ${
                      s.speakerIdentityStatus === 'Matched' ? 'text-emerald-700' :
                      s.speakerIdentityStatus === 'Voice Mismatch' ? 'text-red-700 font-semibold' : 'text-slate-500'
                    }`}>
                      {s.speakerIdentityStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSession(s);
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium text-[11px] flex items-center space-x-1"
                    >
                      <span>Report</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal / Slide-in Session Inspection Sheet */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-slate-900">{selectedSession.id}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                    selectedSession.classification === 'synthetic' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {selectedSession.classification}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{selectedSession.sessionType} — {selectedSession.source}</div>
              </div>

              <button
                onClick={() => setSelectedSession(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Synthetic Prob</span>
                <span className="text-base font-bold font-mono text-slate-950 mt-0.5">
                  {(selectedSession.syntheticProbability * 100).toFixed(1)}%
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Impersonation Risk</span>
                <span className="text-base font-bold font-mono text-slate-950 mt-0.5">
                  {(selectedSession.impersonationRisk * 100).toFixed(0)}%
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Latency</span>
                <span className="text-base font-bold font-mono text-slate-950 mt-0.5">
                  {selectedSession.latencyMs} ms
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Speaker Status</span>
                <span className="text-xs font-bold text-slate-800 mt-1 block truncate">
                  {selectedSession.speakerIdentityStatus}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <span className="font-semibold text-slate-800 block">Forensic Anomaly Diagnosis:</span>
              <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 leading-relaxed">
                {selectedSession.explanation}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1 font-mono">
              <div className="flex justify-between text-slate-500 text-[10px]">
                <span>ON-CHAIN CRYPTOGRAPHIC SHA-256 HASH</span>
                <span className="text-emerald-600 font-medium">Sepolia Anchored</span>
              </div>
              <div className="text-slate-800 break-all text-[11px] bg-white p-2 rounded border border-slate-200">
                {selectedSession.blockchainHash}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedSession(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
