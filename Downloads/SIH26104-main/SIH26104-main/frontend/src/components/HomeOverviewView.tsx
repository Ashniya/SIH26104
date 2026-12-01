import React from 'react';
import { 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Radio, 
  UserCheck, 
  Video, 
  Database, 
  Lock, 
  ExternalLink 
} from 'lucide-react';

interface HomeOverviewProps {
  onNavigate: (tabId: string) => void;
}

export const HomeOverviewView: React.FC<HomeOverviewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Hero Welcome Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-8 space-y-5 shadow-xs">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Verify any voice or video call in under 2 seconds.
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            VERO protects against AI voice cloning, CEO wire fraud, and deepfake video calls—delivering plain-English verdicts without storing personal biometrics.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={() => onNavigate('inspection')}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
          >
            <Radio className="h-4 w-4" />
            <span>Test Voice Clone</span>
          </button>

          <button
            onClick={() => onNavigate('identity')}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
          >
            <UserCheck className="h-4 w-4 text-slate-500" />
            <span>Verify Caller</span>
          </button>
        </div>
      </div>

      {/* Quick Launch Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div 
          onClick={() => onNavigate('inspection')}
          className="bg-white border border-slate-200/90 hover:border-blue-400/80 rounded-2xl p-6 space-y-4 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Radio className="h-5 w-5" />
            </div>
            <span className="flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
              Launch Scanner <ArrowRight className="h-4 w-4 ml-1" />
            </span>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition">
              Live Voice Clone & Scam Scanner
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Test live microphone speech or upload an audio clip to detect AI voice cloning (ElevenLabs, RVC) and scan for financial wire scam triggers in real time.
            </p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('multimodal')}
          className="bg-white border border-slate-200/90 hover:border-blue-400/80 rounded-2xl p-6 space-y-4 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Video className="h-5 w-5" />
            </div>
            <span className="flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
              Open Camera <ArrowRight className="h-4 w-4 ml-1" />
            </span>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
              Video & Lip-Sync Liveness
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Open your webcam to inspect face-swap anomalies, blink timing, and audio-video lip-sync match. Leaves a floating camera preview if you switch pages.
            </p>
          </div>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-500">Detection Latency</div>
          <div className="text-xl font-bold font-mono text-slate-900">142 ms</div>
          <div className="text-[10px] text-blue-600 font-medium">Real-time streaming</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-500">Clone Accuracy</div>
          <div className="text-xl font-bold font-mono text-emerald-600">98.4%</div>
          <div className="text-[10px] text-slate-400">ASVspoof & neural vocoders</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-500">Biometrics Stored</div>
          <div className="text-xl font-bold font-mono text-slate-900">0 Bytes</div>
          <div className="text-[10px] text-emerald-600 font-medium">Zero-biometric architecture</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-500">Sepolia Audit Proofs</div>
          <div className="text-xl font-bold font-mono text-slate-900">1,248</div>
          <div className="text-[10px] text-slate-400">Court-admissible receipts</div>
        </div>
      </div>

      {/* Explore the 4 Security Modules */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">
          Explore the 4 Security Modules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            onClick={() => onNavigate('inspection')}
            className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-xl p-5 space-y-2 shadow-xs cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 font-bold text-xs text-slate-900">
                <Radio className="h-4 w-4 text-blue-600" />
                <span>Unified Live Inspection Hub</span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Run real-time mic or audio file detection paired with contextual wire-scam & OTP fraud scanning.
            </p>
          </div>

          <div 
            onClick={() => onNavigate('identity')}
            className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-xl p-5 space-y-2 shadow-xs cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 font-bold text-xs text-slate-900">
                <UserCheck className="h-4 w-4 text-blue-600" />
                <span>Identity & Verification</span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Test biological presence with a 60-second challenge phrase and detect mid-call voice swaps.
            </p>
          </div>

          <div 
            onClick={() => onNavigate('multimodal')}
            className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-xl p-5 space-y-2 shadow-xs cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 font-bold text-xs text-slate-900">
                <Video className="h-4 w-4 text-blue-600" />
                <span>Multimodal Fusion (Video + Lip-Sync)</span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Inspect live webcam feeds for facial deepfake warping, blink cadence, and phoneme lip-sync lag.
            </p>
          </div>

          <div 
            onClick={() => onNavigate('audit')}
            className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-xl p-5 space-y-2 shadow-xs cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 font-bold text-xs text-slate-900">
                <Database className="h-4 w-4 text-blue-600" />
                <span>Audit & Compliance</span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              View immutable Ethereum Sepolia hashes, cryptographic receipts, and exportable incident history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
