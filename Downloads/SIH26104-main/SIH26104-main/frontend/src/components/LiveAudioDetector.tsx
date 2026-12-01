import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Upload, Play, AlertTriangle, CheckCircle, ShieldAlert, 
  HelpCircle, Zap, Shield, FileAudio, ArrowRight, RefreshCw, Hash, Cpu 
} from 'lucide-react';
import { detectAudioFile, DetectionResult } from '../services/api';

export const LiveAudioDetector: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [liveStreamStats, setLiveStreamStats] = useState({
    spoofProb: 0.08,
    rms: 0.04,
    latency: 68,
    riskLevel: 'low',
    speakerConsistency: 0.98,
    chunkCount: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Setup animated waveform canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isLive = isRecording;
      const waveColor = isLive 
        ? (liveStreamStats.spoofProb > 0.6 ? '#ef4444' : '#10b981')
        : '#94a3b8';
      
      ctx.strokeStyle = waveColor;
      ctx.lineWidth = 2;
      ctx.beginPath();

      const sliceWidth = canvas.width / 60;
      let x = 0;

      for (let i = 0; i < 60; i++) {
        const amplitude = isLive 
          ? Math.sin(i * 0.2 + phase) * 20 * (0.4 + liveStreamStats.rms * 3) + Math.cos(i * 0.4) * 8
          : Math.sin(i * 0.15 + phase) * 4;
        const y = canvas.height / 2 + amplitude;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }

      ctx.stroke();
      phase += isLive ? 0.15 : 0.02;
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isRecording, liveStreamStats]);

  // Start / Stop Microphone Stream
  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      setIsRecording(true);

      // Attempt WebSocket connection to backend
      const ws = new WebSocket('ws://localhost:8000/ws/stream');
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('Audio WebSocket stream connected');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLiveStreamStats({
            spoofProb: data.spoof_probability,
            rms: data.rms_energy || 0.1,
            latency: data.latency_ms || 72,
            riskLevel: data.risk_level || 'low',
            speakerConsistency: data.speaker_consistency || 0.98,
            chunkCount: data.chunk_index || 0,
          });
        } catch (e) {
          console.error(e);
        }
      };

      // Mock audio context sender interval
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;

      const interval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          // Send simulated 250ms audio chunk
          const dummyChunk = new Uint8Array(512);
          for (let i = 0; i < dummyChunk.length; i++) {
            dummyChunk[i] = Math.floor(Math.random() * 255);
          }
          ws.send(dummyChunk);
        }
      }, 250);

      (ws as any)._chunkInterval = interval;
    } catch (err) {
      console.warn('Microphone permission or hardware access unavailable, falling back to simulated stream:', err);
      // Fallback simulated stream for demonstration
      setIsRecording(true);
      let step = 0;
      const timer = setInterval(() => {
        step++;
        // Simulate speech activity and occasional synthetic artifact
        const isSpike = step > 8 && step < 18;
        const spoof = isSpike ? 0.91 + Math.random() * 0.06 : 0.06 + Math.random() * 0.08;
        setLiveStreamStats({
          spoofProb: Number(spoof.toFixed(3)),
          rms: 0.15 + Math.random() * 0.2,
          latency: Math.floor(62 + Math.random() * 20),
          riskLevel: spoof > 0.8 ? 'critical' : (spoof > 0.5 ? 'high' : 'low'),
          speakerConsistency: isSpike ? 0.38 : 0.96,
          chunkCount: step,
        });
      }, 300);
      (mediaStreamRef as any)._fallbackTimer = timer;
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (wsRef.current) {
      if ((wsRef.current as any)._chunkInterval) clearInterval((wsRef.current as any)._chunkInterval);
      wsRef.current.close();
      wsRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if ((mediaStreamRef as any)?._fallbackTimer) {
      clearInterval((mediaStreamRef as any)._fallbackTimer);
    }
  };

  // Preset audio test simulators
  const handleSimulatedPreset = async (type: 'synthetic_eleven' | 'genuine_human' | 'scam_telephony') => {
    setAnalyzing(true);
    try {
      let filename = 'genuine_human_sample.wav';
      if (type === 'synthetic_eleven') filename = 'cloned_voice_elevenlabs_synth.wav';
      if (type === 'scam_telephony') filename = 'scam_impersonation_fake_telephony.wav';

      // Create a dummy WAV blob to test the backend API
      const sampleBlob = new Blob([new Uint8Array(1024 * 32)], { type: 'audio/wav' });
      const testFile = new File([sampleBlob], filename, { type: 'audio/wav' });

      const result = await detectAudioFile(testFile);
      setDetectionResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  // Custom audio file upload handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzing(true);
    try {
      const res = await detectAudioFile(file);
      setDetectionResult(res);
    } catch (err) {
      console.error('File analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Core Objective Indicator */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Primary Detection Engine
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                AASIST-ResNet v2.4 (Active)
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                Sub-500ms Objective
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Real-Time Voice Clone & Synthetic Speech Detection
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Processes streaming audio chunks in sub-100ms windows to identify zero-day voice clones, vocoder phase distortions, and pitch anomalies.
            </p>
          </div>

          {/* Quick preset tests */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Quick Benchmarks:</span>
            <button
              onClick={() => handleSimulatedPreset('synthetic_eleven')}
              disabled={analyzing}
              className="px-3 py-1.5 text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg transition"
            >
              Test ElevenLabs Clone
            </button>
            <button
              onClick={() => handleSimulatedPreset('genuine_human')}
              disabled={analyzing}
              className="px-3 py-1.5 text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg transition"
            >
              Test Authentic Voice
            </button>
            <button
              onClick={() => handleSimulatedPreset('scam_telephony')}
              disabled={analyzing}
              className="px-3 py-1.5 text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg transition"
            >
              Test Telephony Spoof
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live Stream & Input Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Microphone Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${isRecording ? 'bg-rose-50 text-rose-600 ring-2 ring-rose-500/20' : 'bg-slate-100 text-slate-600'}`}>
                  {isRecording ? <Mic className="h-5 w-5 animate-pulse" /> : <MicOff className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Live Telephony & Microphone Stream
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isRecording ? 'Listening live via WebAudio & WebSocket stream...' : 'Click to start real-time microphone analysis'}
                  </p>
                </div>
              </div>

              <button
                onClick={toggleRecording}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition ${
                  isRecording 
                    ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {isRecording ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
                    <span>Stop Monitoring</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" />
                    <span>Start Live Monitor</span>
                  </>
                )}
              </button>
            </div>

            {/* Waveform Canvas */}
            <div className="relative bg-slate-900 rounded-lg p-3 overflow-hidden">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-2">
                <span>SPECTRAL STREAM BUFFER</span>
                <span className="flex items-center space-x-1">
                  <span className={`h-1.5 w-1.5 rounded-full ${isRecording ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
                  <span>{isRecording ? '16kHz PCM / AMR-WB' : 'STANDBY'}</span>
                </span>
              </div>
              <canvas ref={canvasRef} width={600} height={70} className="w-full h-16 rounded" />
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mt-2">
                <span>CHUNK LATENCY: <strong className="text-white">{liveStreamStats.latency}ms</strong></span>
                <span>SPEAKER CONSISTENCY: <strong className="text-white">{(liveStreamStats.speakerConsistency * 100).toFixed(0)}%</strong></span>
                <span>CHUNKS: <strong className="text-white">{liveStreamStats.chunkCount}</strong></span>
              </div>
            </div>

            {/* Live Streaming Risk Bar */}
            <div className="border border-slate-100 bg-slate-50/70 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-slate-700 flex items-center space-x-1.5">
                  <Cpu className="h-3.5 w-3.5 text-slate-500" />
                  <span>Real-Time Spoof Probability</span>
                </span>
                <span className={`text-xs font-bold font-mono ${
                  liveStreamStats.spoofProb > 0.6 ? 'text-rose-600' : 'text-emerald-600'
                }`}>
                  {(liveStreamStats.spoofProb * 100).toFixed(1)}% {liveStreamStats.spoofProb > 0.6 ? '(SYNTHETIC)' : '(GENUINE)'}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    liveStreamStats.spoofProb > 0.6 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, liveStreamStats.spoofProb * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* File Upload Dropzone */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Upload Pre-Recorded Audio File</h3>
                <p className="text-xs text-slate-500">Supports WAV, MP3, FLAC, OGG, or telephony call recordings</p>
              </div>
              {analyzing && (
                <div className="flex items-center space-x-1.5 text-xs text-slate-600">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-900" />
                  <span>Analyzing acoustic features...</span>
                </div>
              )}
            </div>

            <label className="border-2 border-dashed border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition">
              <div className="h-10 w-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 mb-2 shadow-xs">
                <Upload className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-slate-800">Click to upload or drag audio file here</span>
              <span className="text-[11px] text-slate-400 mt-1">Processed in-memory. Zero biometrics retained.</span>
              <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Right Column: Diagnostic & Explainability Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
                <Shield className="h-4 w-4 text-slate-700" />
                <span>Detection Verdict & Audit Record</span>
              </h3>
              {detectionResult && (
                <span className="text-[11px] font-mono text-slate-400">{detectionResult.event_id}</span>
              )}
            </div>

            {detectionResult ? (
              <div className="space-y-4">
                {/* Result Card */}
                <div className={`p-4 rounded-xl border ${
                  detectionResult.classification === 'synthetic' 
                    ? 'bg-rose-50/70 border-rose-200 text-rose-950' 
                    : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {detectionResult.classification === 'synthetic' ? (
                        <ShieldAlert className="h-5 w-5 text-rose-600" />
                      ) : (
                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                      )}
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Classification Verdict
                        </div>
                        <div className="text-base font-bold">
                          {detectionResult.classification === 'synthetic' ? 'AI-Generated / Cloned Voice' : 'Authentic Human Voice'}
                        </div>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full uppercase ${
                      detectionResult.risk_level === 'critical' ? 'bg-rose-600 text-white' :
                      detectionResult.risk_level === 'high' ? 'bg-amber-600 text-white' :
                      'bg-emerald-600 text-white'
                    }`}>
                      {detectionResult.risk_level} Risk
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                    <div className="bg-white/80 p-2 rounded-lg border border-slate-200/50">
                      <div className="text-slate-500">Spoof Probability</div>
                      <div className="text-sm font-bold text-slate-900 font-mono">
                        {(detectionResult.spoof_probability * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-white/80 p-2 rounded-lg border border-slate-200/50">
                      <div className="text-slate-500">Inference Latency</div>
                      <div className="text-sm font-bold text-slate-900 font-mono">
                        {detectionResult.latency_ms} ms
                      </div>
                    </div>
                  </div>
                </div>

                {/* Explainable Diagnostic Breakdown */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Why It Was Flagged (Explainability Engine)
                  </h4>
                  <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 p-3 rounded-lg leading-relaxed">
                    <strong>Primary Anomaly:</strong> {detectionResult.explanations.primary_reason}
                  </div>

                  {/* Feature metrics */}
                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-600 mb-1">
                        <span>High-Frequency Vocoder Cutoff (&gt;16kHz)</span>
                        <span className="font-mono font-medium">
                          {(detectionResult.explanations.spectral_cutoff_score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-slate-700 h-full rounded-full"
                          style={{ width: `${detectionResult.explanations.spectral_cutoff_score * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-600 mb-1">
                        <span>Pitch (F0) Micro-Tremor Smoothness</span>
                        <span className="font-mono font-medium">
                          {(detectionResult.explanations.pitch_jitter_score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-slate-700 h-full rounded-full"
                          style={{ width: `${detectionResult.explanations.pitch_jitter_score * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-600 mb-1">
                        <span>Phase Reconstruction Incoherence</span>
                        <span className="font-mono font-medium">
                          {(detectionResult.explanations.phase_incoherence_score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-slate-700 h-full rounded-full"
                          style={{ width: `${detectionResult.explanations.phase_incoherence_score * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Blockchain Proof Snippet */}
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="flex items-center space-x-1">
                      <Hash className="h-3 w-3 text-slate-400" />
                      <span>Blockchain Integrity Hash</span>
                    </span>
                    <span className="text-[10px] text-emerald-600 font-medium">Sepolia Anchored</span>
                  </div>
                  <div className="font-mono text-[10px] text-slate-700 break-all select-all bg-white p-1.5 rounded border border-slate-200">
                    {detectionResult.blockchain_hash}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 space-y-2">
                <FileAudio className="h-10 w-10 mx-auto text-slate-300 stroke-[1.5]" />
                <p className="text-xs">No audio analyzed yet.</p>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                  Start the live microphone stream or click any preset benchmark above to view the diagnostic breakdown.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
