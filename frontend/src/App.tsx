import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { HomeOverviewView } from './components/HomeOverviewView';
import { UnifiedInspectionHub } from './components/UnifiedInspectionHub';
import { IdentityVerificationView } from './components/IdentityVerificationView';
import { MultimodalFusionView } from './components/MultimodalFusionView';
import { IntelligenceGraphView } from './components/IntelligenceGraphView';
import { SecurityAlertsView } from './components/SecurityAlertsView';
import { MultilingualBenchmarkView } from './components/MultilingualBenchmarkView';
import { AuditComplianceView } from './components/AuditComplianceView';
import { SettingsPrivacyView } from './components/SettingsPrivacyView';
import { FloatingCameraPip } from './components/FloatingCameraPip';
import { CameraProvider, useCamera } from './services/CameraContext';
import { sessionStore, SecurityAlert } from './services/sessionStore';
import { Square, CheckCircle2 } from 'lucide-react';

const MainLayout: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [alerts, setAlerts] = useState<SecurityAlert[]>(() => sessionStore.getAlerts());
  const { isCameraActive, cameraTime, stopCamera } = useCamera();

  useEffect(() => {
    const unsub = sessionStore.subscribe(() => {
      setAlerts(sessionStore.getAlerts());
    });
    return unsub;
  }, []);

  const formatCameraTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'overview': return 'Home & Product Overview';
      case 'inspection': return 'Unified Live Inspection Hub';
      case 'identity': return 'Identity & Verification';
      case 'multimodal': return 'Multimodal Fusion (Video + Lip-Sync)';
      case 'network': return 'Voice Fraud Intelligence Graph';
      case 'alerts': return 'Security Incident Alerts';
      case 'benchmark': return 'Indian Multilingual & Codec Benchmark';
      case 'audit': return 'Audit & Cryptographic Compliance';
      case 'settings': return 'Settings & Data Governance';
      default: return 'VERO Deepfake Defense';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex font-sans text-slate-900 selection:bg-blue-100">
      {/* Sidebar with all features organized cleanly */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        activeThreatCount={alerts.filter(a => a.status === 'Active').length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-20 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-20">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {getPageTitle(activeTab)}
            </h2>
          </div>

          {/* Right Header Status Badges */}
          <div className="flex items-center space-x-3 text-xs">
            {/* Camera Active Badge if recording */}
            {isCameraActive && (
              <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold animate-in fade-in">
                <span className="h-2 w-2 rounded-full bg-red-600 animate-ping"></span>
                <span>Camera Active • {formatCameraTime(cameraTime)}</span>
                <button
                  onClick={stopCamera}
                  className="ml-1 bg-red-600 text-white px-2 py-0.5 rounded text-[10px] font-bold hover:bg-red-700 transition"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Engine Status Badge */}
            <div className="flex items-center space-x-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-full text-[11px] font-medium font-mono">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Engine Ready • 142 ms</span>
            </div>
          </div>
        </header>

        {/* Page Views Container with Smooth Animation */}
        <main className="flex-1 max-w-6xl w-full mx-auto p-8 page-transition" key={activeTab}>
          {activeTab === 'overview' && <HomeOverviewView onNavigate={setActiveTab} />}
          {activeTab === 'inspection' && <UnifiedInspectionHub />}
          {activeTab === 'identity' && <IdentityVerificationView />}
          {activeTab === 'multimodal' && <MultimodalFusionView />}
          {activeTab === 'network' && <IntelligenceGraphView />}
          {activeTab === 'alerts' && (
            <SecurityAlertsView 
              alerts={alerts} 
              onOpenSession={() => setActiveTab('inspection')} 
            />
          )}
          {activeTab === 'benchmark' && <MultilingualBenchmarkView />}
          {activeTab === 'audit' && <AuditComplianceView />}
          {activeTab === 'settings' && <SettingsPrivacyView />}
        </main>

        {/* Floating Picture-in-Picture Camera Widget when user navigates away */}
        <FloatingCameraPip 
          currentPage={activeTab} 
          onReturnToMultimodal={() => setActiveTab('multimodal')} 
        />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <CameraProvider>
      <MainLayout />
    </CameraProvider>
  );
};

export default App;
