import React from 'react';
import { Shield, Radio, Activity, Cpu, Database, Network, Globe, Lock, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'audio', label: 'Live Audio Engine', icon: Radio },
    { id: 'context', label: 'Fraud & Call Shield', icon: Activity },
    { id: 'identity', label: 'Speaker & Challenge', icon: Lock },
    { id: 'multimodal', label: 'Multimodal Fusion', icon: Cpu },
    { id: 'graph', label: 'Fraud Intelligence Graph', icon: Network },
    { id: 'blockchain', label: 'Blockchain Audit', icon: Database },
    { id: 'benchmark', label: 'Indian Multilingual', icon: Globe },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Product Name */}
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm ring-1 ring-slate-950/10">
              <Shield className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-xl text-slate-900 tracking-tight">VaniTrust</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                  AI v2.4
                </span>
                <span className="hidden sm:inline-flex items-center text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                  Active Shield
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">
                Real-Time Voice Impersonation Defense & Zero-Biometric Trust Infrastructure
              </p>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="flex items-center space-x-3">
            <div className="hidden lg:flex items-center space-x-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
              <span>Sepolia Contract: <code className="text-slate-800 font-mono font-medium">0x71C8...F940</code></span>
            </div>
            <div className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span className="font-medium text-slate-700">Latency: ~68ms</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 overflow-x-auto py-2 no-scrollbar border-t border-slate-100">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
