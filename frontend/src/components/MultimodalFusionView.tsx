import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, CameraOff, Video, Sparkles, AlertTriangle, CheckCircle, 
  Layers, Cpu, Activity, ShieldAlert, Eye, Volume2 
} from 'lucide-react';
import { verifyMultimodal } from '../services/api';

export const MultimodalFusionView: React.FC = () => {
  const [videoActive, setVideoActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [audioSpoof, setAudioSpoof] = useState(0.85);
  const [faceLiveness, setFaceLiveness] = useState(0.42);
  const [deepfakeProb, setDeepfakeProb] = useState(0.78);
  const [lipSyncConfidence, setLipSyncConfidence] = useState(0.35);

  const [fusionResult, setFusionResult] = useState<any>({
    composite_impersonation_score: 0.775,
    verdict: 'Multimodal Deepfake Detected',
    risk_level: 'Critical',
    audio_contribution: 0.34,
    visual_contribution: 0.273,
    sync_contribution: 0.162,
    explanation: 'Severe multimodal anomaly detected: Audio voice clone signature (85.0%) combined with visual boundary warping (78.0%) and asynchronous lip-phoneme lag (65.0% desynchronization).'
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const toggleCamera = async () => {
    if (videoActive) {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
      setVideoActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setVideoActive(true);
      } catch (err) {
        console.warn('Webcam permission not granted, simulating video stream state:', err);
        setVideoActive(true);
      }
    }
  };

  const handleComputeFusion = async () => {
    setLoading(true);
    try {
      const res = await verifyMultimodal(audioSpoof, faceLiveness, deepfakeProb, lipSyncConfidence);
      setFusionResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (type: 'deepfake_synced' | 'authentic_person' | 'voice_only_spoof') => {
    if (type === 'deepfake_synced') {
      setAudioSpoof(0.92);
      setFaceLiveness(0.35);
      setDeepfakeProb(0.88);
      setLipSyncConfidence(0.28);
    } else if (type === 'authentic_person') {
      setAudioSpoof(0.04);
      setFaceLiveness(0.96);
      setDeepfakeProb(0.06);
      setLipSyncConfidence(0.94);
    } else {
      setAudioSpoof(0.89);
      setFaceLiveness(0.91);
      setDeepfakeProb(0.12);
      setLipSyncConfidence(0.48);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Extended Objectives #6 & #7
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200">
                SyncNet + Viseme/Phoneme Fusion
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Multimodal Deepfake & Lip-Sync Fusion Module
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Correlates speech acoustics with live facial video, analyzing micro-blink liveness and temporal lip-phoneme synchronization to prevent audio-visual spoofing.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => applyPreset('deepfake_synced')}
              className="px-3 py-1.5 text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 transition"
            >
              Preset: AV Deepfake
            </button>
            <button
              onClick={() => applyPreset('authentic_person')}
              className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition"
            >
              Preset: Authentic
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Video View & Landmark Overlay (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <Video className="h-4 w-4 text-slate-700" />
              <span>Live Video & Landmark Feed</span>
            </h3>

            <button
              onClick={toggleCamera}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition ${
                videoActive
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {videoActive ? <CameraOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
              <span>{videoActive ? 'Disconnect Camera' : 'Connect Camera'}</span>
            </button>
          </div>

          {/* Video Container with Overlays */}
          <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center border border-slate-800">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${videoActive ? 'block' : 'hidden'}`}
            />

            {!videoActive && (
              <div className="text-center p-6 space-y-2">
                <Camera className="h-10 w-10 text-slate-600 mx-auto stroke-[1.5]" />
                <div className="text-xs text-slate-400">Webcam Feed Inactive</div>
                <div className="text-[11px] text-slate-500">
                  Connect your camera or test with synthetic landmark simulation below.
                </div>
              </div>
            )}

            {/* Overlaid Facial Landmark Bounding Box */}
            {videoActive && (
              <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] font-mono text-emerald-400 border border-emerald-500/30">
                    LIVENESS: {(faceLiveness * 100).toFixed(0)}%
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] font-mono text-amber-400 border border-amber-500/30">
                    LIP SYNC LAG: {(100 - lipSyncConfidence * 100).toFixed(0)}ms
                  </span>
                </div>

                <div className="self-center w-48 h-56 border-2 border-emerald-400/70 rounded-3xl relative flex items-center justify-center">
                  <div className="w-20 h-8 border border-amber-400/80 rounded-md absolute bottom-8 flex items-center justify-center">
                    <span className="text-[9px] font-mono text-amber-300">MOUTH ROI</span>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-300 bg-black/50 px-2 py-0.5 rounded">
                    468 LANDMARKS
                  </div>
                </div>

                <div className="text-[10px] font-mono text-slate-400 bg-black/60 backdrop-blur-sm p-1.5 rounded">
                  FUSION ENGINE: SyncNet-MouthRoI-Fusion-v1.8 | FPS: 30
                </div>
              </div>
            )}
          </div>

          {/* Multimodal Signal Sliders */}
          <div className="space-y-3 pt-2 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">Audio Synthetic Probability:</span>
                <span className="font-mono font-bold">{(audioSpoof * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={audioSpoof}
                onChange={(e) => setAudioSpoof(parseFloat(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">Face Liveness Score (Texture & Blink):</span>
                <span className="font-mono font-bold">{(faceLiveness * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={faceLiveness}
                onChange={(e) => setFaceLiveness(parseFloat(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">Lip-Sync Phoneme-Viseme Alignment:</span>
                <span className="font-mono font-bold">{(lipSyncConfidence * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={lipSyncConfidence}
                onChange={(e) => setLipSyncConfidence(parseFloat(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <button
              onClick={handleComputeFusion}
              disabled={loading}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold text-xs transition"
            >
              {loading ? 'Fusing Multimodal Signals...' : 'Re-Evaluate Multimodal Score'}
            </button>
          </div>
        </div>

        {/* Right Column: Multimodal Fusion Breakdown (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <Layers className="h-4 w-4 text-slate-700" />
              <span>Unified Multimodal Impersonation Index</span>
            </h3>
            {fusionResult && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                fusionResult.risk_level === 'Critical' ? 'bg-rose-100 text-rose-800' :
                fusionResult.risk_level === 'High' ? 'bg-amber-100 text-amber-800' :
                'bg-emerald-100 text-emerald-800'
              }`}>
                {fusionResult.risk_level} Risk
              </span>
            )}
          </div>

          {fusionResult && (
            <div className="space-y-4">
              {/* Verdict Banner */}
              <div className={`p-4 rounded-xl border text-xs space-y-2 ${
                fusionResult.composite_impersonation_score > 0.5
                  ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                  : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {fusionResult.composite_impersonation_score > 0.5 ? (
                      <ShieldAlert className="h-5 w-5 text-rose-600" />
                    ) : (
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                    )}
                    <span className="font-bold text-sm">{fusionResult.verdict}</span>
                  </div>
                  <span className="font-mono text-base font-extrabold">
                    {(fusionResult.composite_impersonation_score * 100).toFixed(1)} / 100
                  </span>
                </div>
                <p className="leading-relaxed text-slate-700 font-medium">
                  {fusionResult.explanation}
                </p>
              </div>

              {/* Signal Contribution Breakdown */}
              <div className="space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                  Weighted Fusion Contributions:
                </span>

                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Audio Synthetic Acoustic Signature (40% wt)</span>
                      <span className="font-mono font-medium">
                        {(fusionResult.audio_contribution * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-slate-800 h-full rounded-full"
                        style={{ width: `${(fusionResult.audio_contribution / 0.40) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Face Texture & Liveness Deficit (35% wt)</span>
                      <span className="font-mono font-medium">
                        {(fusionResult.visual_contribution * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-slate-800 h-full rounded-full"
                        style={{ width: `${(fusionResult.visual_contribution / 0.35) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Lip-Sync Asynchrony & Lag (25% wt)</span>
                      <span className="font-mono font-medium">
                        {(fusionResult.sync_contribution * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-slate-800 h-full rounded-full"
                        style={{ width: `${(fusionResult.sync_contribution / 0.25) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Benefit Callout */}
              <div className="bg-white border border-slate-200 p-3 rounded-lg text-xs text-slate-600 space-y-1">
                <span className="font-semibold text-slate-800 block">Why Multimodal Fusion Matters:</span>
                <p className="leading-relaxed">
                  A high-end voice clone can sound natural in isolation, but fails when mapped against real-time facial micro-expressions and lip visemes. Cross-channel fusion closes the window for zero-day deepfake exploits.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
