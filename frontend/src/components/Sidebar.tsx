import React from 'react';
import { 
  Home, 
  Radio, 
  UserCheck, 
  Video, 
  Network, 
  AlertTriangle, 
  Globe, 
  Database, 
  Settings, 
  ShieldCheck, 
  Lock,
  LucideIcon
} from 'lucide-react';
import { useCamera } from '../services/CameraContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeThreatCount?: number;
}

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  hasBadge?: boolean;
  badge?: number | string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  activeThreatCount = 2 
}) => {
  const { isCameraActive } = useCamera();

  const groups: NavGroup[] = [
    {
      title: 'CORE PLATFORM',
      items: [
        { id: 'overview', label: 'Home & Overview', icon: Home },
        { id: 'inspection', label: 'Live Inspection Hub', icon: Radio },
        { id: 'identity', label: 'Identity & Verification', icon: UserCheck },
        { id: 'multimodal', label: 'Multimodal Fusion', icon: Video, hasBadge: isCameraActive },
      ]
    },
    {
      title: 'THREAT INTELLIGENCE',
      items: [
        { id: 'network', label: 'Fraud Intelligence Graph', icon: Network },
        { id: 'alerts', label: 'Security Alerts', icon: AlertTriangle, badge: activeThreatCount },
        { id: 'benchmark', label: 'Multilingual Benchmark', icon: Globe },
      ]
    },
    {
      title: 'SECURITY & TRUST',
      items: [
        { id: 'audit', label: 'Audit & Compliance', icon: Database },
        { id: 'settings', label: 'Settings & Privacy', icon: Settings },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-50/70 border-r border-slate-200/80 flex flex-col justify-between shrink-0 select-none z-30 min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="h-20 border-b border-slate-200/70 flex items-center px-6">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-base text-slate-900 tracking-tight flex items-center space-x-1.5">
                <span>VERO</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium font-serif italic">Veritas in Voce</span>
            </div>
          </div>
        </div>

        {/* Navigation Categories */}
        <nav className="p-3 space-y-4 mt-1">
          {groups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-blue-50/90 text-blue-700 font-bold border border-blue-200/70 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950 hover:bg-white/80'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="tracking-tight">{item.label}</span>
                    </div>

                    <div className="flex items-center space-x-1">
                      {item.hasBadge && (
                        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
                      )}
                      {item.badge !== undefined && Number(item.badge) > 0 && (
                        <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                          isActive ? 'bg-blue-600 text-white' : 'bg-red-100 text-red-700'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Zero Biometric Privacy Card */}
      <div className="p-4 m-3 bg-blue-50/50 border border-blue-100 rounded-xl space-y-1 text-xs">
        <div className="flex items-center space-x-1.5 text-blue-800 font-semibold text-[11px]">
          <Lock className="h-3.5 w-3.5 text-blue-600" />
          <span>Zero-Biometric Storage</span>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          Audio and video stay in volatile memory only. Only SHA-256 cryptographic proofs are anchored.
        </p>
      </div>
    </aside>
  );
};
