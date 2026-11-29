import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { LiveDetectionWorkspace } from './components/LiveDetectionWorkspace';
import { VoiceIdentityView } from './components/VoiceIdentityView';
import { ContinuousSpeakerMonitoringView } from './components/ContinuousSpeakerMonitoringView';
import { ContextAwareFraudView } from './components/ContextAwareFraudView';
import { MultimodalFusionView } from './components/MultimodalFusionView';
import { IntelligenceGraphView } from './components/IntelligenceGraphView';
import { SecurityAlertsView } from './components/SecurityAlertsView';
import { DetectionHistoryView } from './components/DetectionHistoryView';
import { ReportsAnalyticsView } from './components/ReportsAnalyticsView';
import { BlockchainLedgerView } from './components/BlockchainLedgerView';
import { SettingsPrivacyView } from './components/SettingsPrivacyView';

import { sessionStore, SessionRecord, SecurityAlert } from './services/sessionStore';
import { PanelLeft, PanelLeftClose, ShieldCheck } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [inspectSessionId, setInspectSessionId] = useState<string | null>(null);

  const [sessions, setSessions] = useState<SessionRecord[]>(() => sessionStore.getSessions());
  const [alerts, setAlerts] = useState<SecurityAlert[]>(() => sessionStore.getAlerts());

  useEffect(() => {
    const unsubscribe = sessionStore.subscribe(() => {
      setSessions(sessionStore.getSessions());
      setAlerts(sessionStore.getAlerts());
    });
    return unsubscribe;
  }, []);

  const handleOpenSessionFromAlert = (sessionId: string) => {
    setInspectSessionId(sessionId);
    setActiveTab('detection-history');
  };

  const getSectionTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'live-detection': return 'Live Voice Detection';
      case 'voice-identity': return 'Voice Identity & Challenge Verification';
      case 'speaker-monitoring': return 'Continuous Speaker Monitoring';
      case 'face-video': return 'Face & Video Verification';
      case 'threat-intelligence': return 'Threat Intelligence';
      case 'security-alerts': return 'Security Alerts';
      case 'detection-history': return 'Detection History Archive';
      case 'reports': return 'Reports & Analytics';
      case 'blockchain-audit': return 'Blockchain Audit Ledger';
      case 'settings-privacy': return 'Settings & Privacy Governance';
      default: return 'Cybersecurity Workspace';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900 selection:bg-slate-200">
      {/* Collapsible Sidebar with Exact Groups */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(t) => {
          setInspectSessionId(null);
          setActiveTab(t);
        }}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        alertCount={alerts.filter(a => a.status === 'Active').length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center space-x-4">
            {/* Toggle button */}
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition"
              title={isSidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            >
              {isSidebarCollapsed ? (
                <PanelLeft className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>

            {/* When Sidebar is MINIMIZED (Collapsed), the Title returns OUTSIDE the sidebar here! */}
            {isSidebarCollapsed && (
              <div className="flex items-center space-x-3 transition-opacity duration-200">
                <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-xs">
                  <ShieldCheck className="h-4.5 w-4.5 text-blue-500" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-lg text-slate-950 tracking-tight font-sans">VERO</span>
                    <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      Enterprise
                    </span>
                    <span className="text-xs text-slate-400 font-serif italic hidden sm:inline">
                      Veritas in Voce
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* When sidebar is EXPANDED, title is inside sidebar; here we show section breadcrumb */}
            {!isSidebarCollapsed && (
              <div className="text-xs font-medium text-slate-500 flex items-center space-x-1.5">
                <span className="text-slate-400">VERO /</span>
                <span className="text-slate-900 font-semibold">{getSectionTitle(activeTab)}</span>
              </div>
            )}
          </div>

          {/* Right Header Badges */}
          <div className="flex items-center space-x-3 text-xs">
            <div className="hidden sm:flex items-center space-x-2 text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span>Zero-Biometrics Privacy Engine</span>
            </div>
            <div className="flex items-center space-x-1.5 font-mono text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
              <span>Sepolia:</span>
              <strong className="text-slate-800">0x71C8...F940</strong>
            </div>
          </div>
        </header>

        {/* Page Views Container */}
        <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              sessions={sessions}
              alerts={alerts}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'live-detection' && <LiveDetectionWorkspace />}

          {activeTab === 'voice-identity' && <VoiceIdentityView />}

          {activeTab === 'speaker-monitoring' && <ContinuousSpeakerMonitoringView />}

          {activeTab === 'face-video' && <MultimodalFusionView />}

          {activeTab === 'threat-intelligence' && <IntelligenceGraphView />}

          {activeTab === 'security-alerts' && (
            <SecurityAlertsView
              alerts={alerts}
              onOpenSession={handleOpenSessionFromAlert}
            />
          )}

          {activeTab === 'detection-history' && (
            <DetectionHistoryView
              sessions={sessions}
              initialSelectedSessionId={inspectSessionId}
            />
          )}

          {activeTab === 'reports' && <ReportsAnalyticsView sessions={sessions} />}

          {activeTab === 'blockchain-audit' && <BlockchainLedgerView />}

          {activeTab === 'settings-privacy' && <SettingsPrivacyView />}
        </main>

        {/* Clean Footer */}
        <footer className="border-t border-slate-200 bg-white py-4 px-8 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>VERO (Veritas in Voce) — AI-Powered Voice Cloning & Multimodal Deepfake Defense Platform</div>
          <div className="font-mono text-[11px]">Strict in-memory processing • Zero raw biometrics retained</div>
        </footer>
      </div>
    </div>
  );
};

export default App;
