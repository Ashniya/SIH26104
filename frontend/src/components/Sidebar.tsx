import React from 'react';
import { 
  Home, 
  Radio, 
  UserCheck, 
  Video, 
  Database, 
  ShieldCheck, 
  Lock 
} from 'lucide-react';
import { useCamera } from '../services/CameraContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { isCameraActive } = useCamera();

  const navItems = [
    { id: 'overview', label: 'Home & Overview', icon: Home },
    { id: 'inspection', label: 'Live Inspection Hub', icon: Radio },
    { id: 'identity', label: 'Identity & Verification', icon: UserCheck },
    { id: 'multimodal', label: 'Multimodal Fusion', icon: Video, hasBadge: isCameraActive },
    { id: 'audit', label: 'Audit & Compliance', icon: Database },
  ];

  return (
    <aside className="w-64 bg-slate-50/60 border-r border-slate-200/80 flex flex-col justify-between shrink-0 select-none z-30 min-h-screen">
      {/* Top Header */}
      <div>
        <div className="h-20 border-b border-slate-200/70 flex items-center px-6">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-base text-slate-900 tracking-tight flex items-center space-x-1.5">
                <span>VERO</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">Deepfake Defense</span>
            </div>
          </div>
        </div>

        {/* 5 Clean Navigation Tabs */}
        <nav className="p-3 space-y-1.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-50/90 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-white/80'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span className="tracking-tight">{item.label}</span>
                </div>
                {item.hasBadge && (
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Privacy Card */}
      <div className="p-4 m-3 bg-blue-50/50 border border-blue-100 rounded-xl space-y-1.5 text-xs">
        <div className="flex items-center space-x-1.5 text-blue-800 font-semibold text-[11px]">
          <Lock className="h-3.5 w-3.5 text-blue-600" />
          <span>Zero-Biometric Storage</span>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          Audio and video stay in volatile memory only. Only cryptographic SHA-256 verdicts are logged.
        </p>
      </div>
    </aside>
  );
};
