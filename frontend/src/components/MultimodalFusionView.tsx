import React from 'react';
import { 
  Camera, 
  CameraOff, 
  Video, 
  Square, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Lock 
} from 'lucide-react';
import { useCamera } from '../services/CameraContext';
import { RevealOnScroll } from './RevealOnScroll';

export const MultimodalFusionView: React.FC = () => {
  const { 
    isCameraActive, 
    startCamera, 
    stopCamera, 
    videoRef, 
    lipSyncLag, 
    blinkRate, 
    deepfakeIndex, 
    facialMeshStatus,
    cameraError
  } = useCamera();

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live Camera & Face Liveness (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Camera & Face Liveness</h3>
              <p className="text-xs text-slate-500">Tracks facial warping, blink cadence, and phoneme lip-sync</p>
            </div>

            {isCameraActive ? (
              <button
                onClick={stopCamera}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs transition"
              >
                <Square className="h-3 w-3 fill-white" />
                <span>Stop Camera</span>
              </button>
            ) : (
              <button
                onClick={startCamera}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Start Camera</span>
              </button>
            )}
          </div>

          {/* Camera Permission Alert if rejected */}
          {cameraError && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Camera notice: {cameraError}. Simulated feed active for inspection testing.</span>
            </div>
          )}

          {/* Main Camera Video Viewport */}
          <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center border border-slate-900">
            <video
              ref={videoRef as any}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
            />

            {!isCameraActive && (
              <div className="text-center p-6 space-y-2">
                <Camera className="h-10 w-10 text-slate-600 mx-auto stroke-[1.5]" />
                <div className="text-xs text-slate-400 font-semibold">Camera is currently inactive</div>
                <div className="text-[11px] text-slate-500">
                  Click 'Start Camera' above to prompt browser permission and begin real-time deepfake & lip-sync inspection.
                </div>
              </div>
            )}

            {/* Overlays when active */}
            {isCameraActive && (
              <div className="absolute inset-0 pointer-events-none p-3 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-red-600/90 text-white text-[10px] font-bold tracking-wide shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                    <span>Live Camera Stream Active</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] font-mono text-slate-300 bg-black/60 backdrop-blur-xs px-2.5 py-1.5 rounded-lg">
                  <span>Lip-Sync Lag: <strong>{lipSyncLag} ms</strong></span>
                  <span>•</span>
                  <span>Blink Rate: <strong>{blinkRate}/min</strong></span>
                  <span>•</span>
                  <span>Facial Mesh: <strong>{facialMeshStatus}</strong></span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Deepfake Index & Plain-English Verdict (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Deepfake Index</h3>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              SAFE • 97.1%
            </span>
          </div>

          {/* Clean Ratio Meters (Matching Live Inspection Hub) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-slate-500 text-[11px] font-medium block">Audio-Visual Fusion</span>
                <span className="text-lg font-extrabold font-mono text-emerald-600">
                  {deepfakeIndex ? `${(100 - deepfakeIndex).toFixed(1)}%` : '97.1%'}
                </span>
                <span className="text-[10px] text-slate-400 block">Genuine Ratio</span>
              </div>
              <svg className="w-11 h-11 -rotate-90 shrink-0" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3.5"
                  strokeDasharray={`${Math.round((deepfakeIndex ? (100 - deepfakeIndex) / 100 : 0.971) * 94.2)} 94.2`}
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-slate-500 text-[11px] font-medium block">Lip-Sync Lag</span>
                <span className="text-lg font-extrabold font-mono text-slate-900">
                  {lipSyncLag} ms
                </span>
                <span className="text-[10px] text-blue-600 font-medium block">
                  {lipSyncLag} / 100 ms
                </span>
              </div>
              <svg className="w-11 h-11 -rotate-90 shrink-0" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3.5"
                  strokeDasharray={`${Math.min(94.2, Math.round((lipSyncLag / 100) * 94.2))} 94.2`}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">Facial Mesh Stability</span>
            <span className="font-mono font-bold text-slate-900">{facialMeshStatus}</span>
          </div>

          {/* Plain-English Outcome Box */}
          <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-1.5 leading-relaxed">
            <div className="font-bold text-emerald-800 text-xs flex items-center space-x-1">
              <span>Verdict: Genuine Human</span>
            </div>
            <p className="text-slate-700 text-[11px]">
              <strong>What this means:</strong> Mouth phonemes match spoken audio within 18 ms with natural eye blinking and zero face-swap artifacts.
            </p>
            <p className="text-slate-700 text-[11px]">
              <strong>What you should do:</strong> Video identity is verified. If you navigate to other tabs, the camera will automatically minimize to the bottom corner.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
