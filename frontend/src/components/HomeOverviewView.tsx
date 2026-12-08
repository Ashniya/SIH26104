import React from 'react';
import {
  ArrowRight,
  Radio,
  UserCheck,
  Video,
  Database,
  Mic,
  Upload,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { RevealOnScroll } from './RevealOnScroll';

interface HomeOverviewProps {
  onNavigate: (tabId: string) => void;
}

export const HomeOverviewView: React.FC<HomeOverviewProps> = ({ onNavigate }) => {
  const quickTools = [
    { id: 'inspection', label: 'Live Mic Scan', icon: Mic },
    { id: 'inspection', label: 'Upload Audio', icon: Upload },
    { id: 'multimodal', label: 'Video Liveness', icon: Video },
    { id: 'identity', label: 'Challenge Phrase', icon: UserCheck },
    { id: 'alerts', label: 'Fraud Alerts', icon: ShieldAlert },
    { id: 'audit', label: 'Audit Ledger', icon: Database }
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Greeting Header */}
      <RevealOnScroll>
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">Welcome back to VERO</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            What Are We Verifying Today?
          </h1>
        </div>
      </RevealOnScroll>

      {/* Vibrant Blue-to-Cyan Gradient Hero Banner (Matching Reference & Landing Theme) */}
      <RevealOnScroll delayMs={100}>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 p-7 sm:p-9 text-white shadow-lg">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-white/20 backdrop-blur-xs text-[10px] font-mono uppercase tracking-widest font-semibold">
                READY WHEN YOU ARE
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Verify Any Voice or Call
              </h2>
              <p className="text-xs sm:text-sm text-blue-50/95 leading-relaxed">
                Detect AI voice clones, CEO wire-transfer scams, and deepfake video calls in real time—without storing personal biometrics.
              </p>
            </div>

            <button
              onClick={() => onNavigate('inspection')}
              className="shrink-0 bg-white hover:bg-slate-50 text-slate-900 px-5 py-3 rounded-xl text-xs font-bold shadow-md transition flex items-center space-x-2 self-start md:self-center"
            >
              <span>Start Live Detection</span>
              <ArrowRight className="h-4 w-4 text-blue-600" />
            </button>
          </div>
        </div>
      </RevealOnScroll>

      {/* Quick Action Pill Row */}
      <RevealOnScroll delayMs={180}>
        <div className="flex flex-wrap items-center gap-2.5">
          {quickTools.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <button
                key={idx}
                onClick={() => onNavigate(tool.id)}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 hover:border-blue-300 hover:shadow-xs text-xs font-semibold text-slate-700 transition"
              >
                <Icon className="h-3.5 w-3.5 text-blue-600" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>
      </RevealOnScroll>

      {/* Guides & Core Features Section */}
      <RevealOnScroll delayMs={240}>
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Guides &amp; Core Features</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              onClick={() => onNavigate('inspection')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-5 flex items-start space-x-4 cursor-pointer transition shadow-xs group"
            >
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Radio className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition">
                  Live Voice Clone Detection
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Record from your microphone or upload a clip to check for AI synthesis and wire-scam keywords.
                </p>
              </div>
            </div>

            <div
              onClick={() => onNavigate('identity')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-5 flex items-start space-x-4 cursor-pointer transition shadow-xs group"
            >
              <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-sky-600 transition">
                  60-Second Challenge Phrase
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Ask the caller to read a live phrase to defeat pre-recorded audio clips and mid-call voice swaps.
                </p>
              </div>
            </div>

            <div
              onClick={() => onNavigate('multimodal')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-5 flex items-start space-x-4 cursor-pointer transition shadow-xs group"
            >
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Video className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition">
                  Video &amp; Lip-Sync Liveness
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Inspect live webcam feeds for face-swap artifacts and lip-sync lag, with floating corner preview.
                </p>
              </div>
            </div>

            <div
              onClick={() => onNavigate('audit')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-5 flex items-start space-x-4 cursor-pointer transition shadow-xs group"
            >
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition">
                  Zero-Biometric Blockchain Audit
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Every verdict is sealed as a tamper-proof SHA-256 receipt on Ethereum Sepolia without saving audio.
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
};
