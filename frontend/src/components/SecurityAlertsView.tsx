import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Filter, 
  ShieldAlert, 
  ExternalLink, 
  Lock, 
  RefreshCw 
} from 'lucide-react';
import { sessionStore, SecurityAlert } from '../services/sessionStore';

interface SecurityAlertsViewProps {
  alerts: SecurityAlert[];
  onOpenSession: (sessionId: string) => void;
}

export const SecurityAlertsView: React.FC<SecurityAlertsViewProps> = ({ alerts, onOpenSession }) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'All' | 'Active' | 'Resolved'>('All');

  const filteredAlerts = alerts.filter(alert => {
    if (activeTab === 'Active' && alert.status === 'Resolved') return false;
    if (activeTab === 'Resolved' && alert.status !== 'Resolved') return false;
    if (filterSeverity !== 'All' && alert.severity !== filterSeverity) return false;
    if (filterCategory !== 'All' && alert.category !== filterCategory) return false;
    return true;
  });

  const handleStatusChange = (alertId: string, newStatus: SecurityAlert['status']) => {
    sessionStore.updateAlertStatus(alertId, newStatus);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
              INCIDENT RESPONSE
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-red-50 text-red-700 border border-red-200 font-mono">
              {alerts.filter(a => a.status === 'Active').length} Active Threats
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Security Incident Alerts</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational triage queue for synthetic voice anomalies, failed speaker challenges, and coercion events.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center space-x-1.5 p-1 bg-slate-100 rounded-lg text-xs">
          {(['All', 'Active', 'Resolved'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded-md font-medium transition ${
                activeTab === tab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <span className="text-slate-500 flex items-center space-x-1">
            <Filter className="h-3.5 w-3.5" />
            <span>Filter:</span>
          </span>

          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            <option value="All">All Categories</option>
            <option value="Synthetic Voice">Synthetic Voice</option>
            <option value="Speaker Swap">Speaker Swap</option>
            <option value="Financial Coercion">Financial Coercion</option>
            <option value="Face Deepfake">Face Deepfake</option>
            <option value="Challenge Failed">Challenge Failed</option>
          </select>
        </div>

        <span className="text-slate-400 font-mono text-[11px]">
          Showing {filteredAlerts.length} of {alerts.length} incidents
        </span>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white border rounded-xl p-5 space-y-3 transition ${
                alert.status === 'Resolved' ? 'border-slate-200 opacity-70' :
                alert.severity === 'Critical' ? 'border-red-200 shadow-xs' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                    alert.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                    alert.severity === 'High' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {alert.severity}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{alert.id}</span>
                  <span className="text-slate-300">•</span>
                  <h3 className="font-semibold text-sm text-slate-900">{alert.title}</h3>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <span className="font-mono text-slate-400 text-[11px]">
                    {new Date(alert.timestamp).toLocaleString()}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                    alert.status === 'Active' ? 'bg-red-50 text-red-700 border border-red-200' :
                    alert.status === 'Under Review' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {alert.status}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="text-slate-700 leading-relaxed font-medium">
                  {alert.detectionReason}
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-600 space-y-1">
                  <strong className="text-slate-800 block">Mitigation Guidance:</strong>
                  <p className="leading-relaxed">{alert.recommendedAction}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <button
                  onClick={() => onOpenSession(alert.sessionId)}
                  className="font-mono text-[11px] text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                >
                  <span>Inspect Session {alert.sessionId}</span>
                  <ExternalLink className="h-3 w-3" />
                </button>

                <div className="flex items-center space-x-2">
                  {alert.status !== 'Resolved' ? (
                    <>
                      {alert.status !== 'Under Review' && (
                        <button
                          onClick={() => handleStatusChange(alert.id, 'Under Review')}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
                        >
                          Mark Under Review
                        </button>
                      )}
                      <button
                        onClick={() => handleStatusChange(alert.id, 'Resolved')}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
                      >
                        Resolve Alert
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(alert.id, 'Active')}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium transition"
                    >
                      Reopen Alert
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400 space-y-2 text-xs">
            <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-500 stroke-[1.5]" />
            <p className="font-semibold text-slate-800">No matching security alerts found.</p>
            <p>Your filter settings yielded zero incidents.</p>
          </div>
        )}
      </div>
    </div>
  );
};
