import React from 'react';
import { 
  LayoutDashboard, 
  Radio, 
  UserCheck, 
  Activity, 
  Video, 
  Network, 
  AlertTriangle, 
  History, 
  FileText, 
  Database, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  alertCount?: number;
}

interface NavGroup {
  title: string;
  items: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  alertCount = 2
}) => {
  const groups: NavGroup[] = [
    {
      title: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
      ]
    },
    {
      title: 'PROTECTION',
      items: [
        { id: 'live-detection', label: 'Live Detection', icon: Radio },
        { id: 'voice-identity', label: 'Voice Identity', icon: UserCheck },
        { id: 'speaker-monitoring', label: 'Speaker Monitoring', icon: Activity },
        { id: 'face-video', label: 'Face & Video Verification', icon: Video }
      ]
    },
    {
      title: 'THREAT MANAGEMENT',
      items: [
        { id: 'threat-intelligence', label: 'Threat Intelligence', icon: Network },
        { id: 'security-alerts', label: 'Security Alerts', icon: AlertTriangle, badge: alertCount },
        { id: 'detection-history', label: 'Detection History', icon: History },
        { id: 'reports', label: 'Reports', icon: FileText }
      ]
    },
    {
      title: 'SECURITY',
      items: [
        { id: 'blockchain-audit', label: 'Blockchain Audit', icon: Database },
        { id: 'settings-privacy', label: 'Settings & Privacy', icon: Settings }
      ]
    }
  ];

  return (
    <aside
      className={`bg-white border-r border-slate-200 flex flex-col transition-[width] duration-200 ease-in-out shrink-0 select-none z-30 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Header inside Sidebar: Displays VERO brand ONLY when expanded */}
      <div className="h-16 border-b border-slate-200 flex items-center justify-between px-4">
        {!isCollapsed ? (
          <div className="flex items-center space-x-2.5 overflow-hidden">
            <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center text-white shrink-0 shadow-xs">
              <ShieldCheck className="h-4.5 w-4.5 text-blue-500" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-base tracking-tight text-slate-950 font-sans">VERO</span>
                <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  Enterprise
                </span>
              </div>
              <span className="text-[11px] text-slate-500 block font-serif italic">Veritas in Voce</span>
            </div>
          </div>
        ) : (
          <div className="mx-auto">
            <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-xs">
              <ShieldCheck className="h-4.5 w-4.5 text-blue-500" />
            </div>
          </div>
        )}

        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
            title="Minimize sidebar"
            aria-label="Minimize sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 py-4 px-2.5 space-y-5 overflow-y-auto overflow-x-hidden">
        {groups.map((group) => (
          <div key={group.title} className="space-y-1">
            {!isCollapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {group.title}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center rounded-lg text-xs font-medium transition-colors ${
                    isCollapsed ? 'justify-center p-2.5' : 'space-x-3 px-3 py-2'
                  } ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  {!isCollapsed && (
                    <div className="flex-1 flex items-center justify-between min-w-0">
                      <span className="truncate">{item.label}</span>
                      {item.badge !== undefined && Number(item.badge) > 0 && (
                        <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded-full ${
                          isActive ? 'bg-blue-600 text-white' : 'bg-red-100 text-red-700'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer / Expand Button */}
      <div className="p-3 border-t border-slate-200">
        {isCollapsed ? (
          <button
            onClick={() => setIsCollapsed(false)}
            className="w-full flex justify-center p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <div className="px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
            <div className="flex items-center space-x-1.5 truncate">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
              <span className="truncate">Defense Shield Online</span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">Sepolia</span>
          </div>
        )}
      </div>
    </aside>
  );
};
