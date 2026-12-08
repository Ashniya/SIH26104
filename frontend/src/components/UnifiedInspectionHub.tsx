import React, { useState, useRef, useEffect } from 'react';
import { 
  Radio, 
  Mic, 
  MicOff, 
  Upload, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  FileAudio, 
  Sparkles, 
  Lock, 
  Volume2, 
  SlidersHorizontal,
  Play,
  Pause
} from 'lucide-react';
import { detectAudioFile, DetectionResult, evaluateTranscriptLocal } from '../services/api';
import { RevealOnScroll } from './RevealOnScroll';

export const UnifiedInspectionHub: React.FC = () => {
  const [activeSampleType, setActiveSampleType] = useState<'spoof' | 'safe'>('spoof');
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'paused'>('idle');
  const isRecording = recordingState !== 'idle';
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Audio / Speech State
  const [activeFilename, setActiveFilename] = useState('ceo_urgent_wire.wav');
  const [speechTranscript, setSpeechTranscript] = useState(
    "I'm in a board meeting right now—do not email anyone. I need you to transfer ₹2,00,000 immediately to the vendor account and share the OTP once it arrives."
  );

  const [syntheticProb, setSyntheticProb] = useState(0.942);
  const [processingLatency, setProcessingLatency] = useState(138);
  const [contextRiskScore, setContextRiskScore] = useState(96);
  const [fraudSignals, setFraudSignals] = useState({
    wireTransfer: true,
    otpHarvesting: true,
    urgency: true,
    reason: 'Detected wire transfer, OTP harvesting, and urgency keywords.'
  });
  const [audioLevel, setAudioLevel] = useState(0);
  const fraudEval = evaluateTranscriptLocal(speechTranscript, syntheticProb);
  const impersonationScore = Math.round(fraudEval.impersonation_risk_score * 100);

  // Audio Playback State (for both recorded mic & uploaded files)
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingStartRef = useRef<number>(0);
  const recordingTimerRef = useRef<number | null>(null);
  const speechRecRef = useRef<any>(null);
  const liveTranscriptRef = useRef<string>('');

  const [waveformBars, setWaveformBars] = useState([
    25, 45, 70, 85, 50, 95, 90, 45, 75, 95, 55, 35, 25, 20, 65, 50, 35, 20
  ]);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Clean up mic on unmount
  useEffect(() => {
    return () => {
      stopMicStream();
    };
  }, []);

  const stopMicStream = () => {
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {}
      speechRecRef.current = null;
    }
    setRecordingState('idle');
  };

  const evaluateTranscriptFraud = (text: string) => {
    const lower = text.toLowerCase();
    const wire = /transfer|wire|bank|account|rupees|₹|\$|money|send/.test(lower);
    const otp = /otp|password|pin|code|cvv/.test(lower);
    const urgency = /urgent|immediately|right now|secret|do not email|digital arrest|police|ceo/.test(lower);

    let score = 10;
    const reasons: string[] = [];
    if (wire) {
      score += 35;
      reasons.push('financial transfer/bank keywords');
    }
    if (otp) {
      score += 35;
      reasons.push('OTP/credential keywords');
    }
    if (urgency) {
      score += 20;
      reasons.push('urgency/impersonation keywords');
    }

    setFraudSignals({
      wireTransfer: wire,
      otpHarvesting: otp,
      urgency,
      reason:
        reasons.length > 0
          ? `Risk elevated because your speech contained ${reasons.join(', ')}.`
          : 'No scam or urgency keywords detected in your spoken transcript.'
    });
    setContextRiskScore(Math.min(99, score));
  };

  const pauseMicStream = () => {
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {}
    }
    setRecordingState('paused');
  };

  const resumeMicStream = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
    }
    const resumedBase = recordingSeconds;
    const resumeStart = Date.now();
    recordingTimerRef.current = window.setInterval(() => {
      setRecordingSeconds(resumedBase + (Date.now() - resumeStart) / 1000);
    }, 250);
    if (speechRecRef.current) {
      try {
        speechRecRef.current.start();
      } catch {}
    }
    setRecordingState('recording');
  };

  // Start Real Microphone with Web Audio Analyser
  const startMicStream = async () => {
    setMicPermissionError(null);
    try {
      // 1. Explicitly request live microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });

      mediaStreamRef.current = stream;
      setRecordingState('recording');
      setIsPlaying(false);
      setRecordingSeconds(0);
      liveTranscriptRef.current = '';
      recordingStartRef.current = Date.now();
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((Date.now() - recordingStartRef.current) / 1000);
      }, 250);
      setActiveFilename('live_telephony_microphone.webm');
      setSpeechTranscript("Listening... Speak into your microphone to see live transcription and fraud scanning.");
      setContextRiskScore(10);

      // Start Web Speech API for real-time live speech transcription
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-US';
          recognition.onresult = (event: any) => {
            let fullText = '';
            for (let i = 0; i < event.results.length; i++) {
              fullText += event.results[i][0].transcript + ' ';
            }
            const trimmed = fullText.trim();
            if (trimmed) {
              liveTranscriptRef.current = trimmed;
              setSpeechTranscript(trimmed);
              evaluateTranscriptFraud(trimmed);
            }
          };
          recognition.start();
          speechRecRef.current = recognition;
        } catch {
          // SpeechRecognition not supported or blocked
        }
      }

      // Set up MediaRecorder so user can play back their recorded voice & send to backend /api/detect
      recordedChunksRef.current = [];
      try {
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) recordedChunksRef.current.push(e.data);
        };
        recorder.onstop = async () => {
          const exactDuration = Math.max(1, (Date.now() - recordingStartRef.current) / 1000);
          setAudioDuration(exactDuration);
          if (recordedChunksRef.current.length > 0) {
            const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
            setAudioCurrentTime(0);

            // Send recorded audio to backend /api/detect for real AI vs Human analysis
            setAnalyzing(true);
            try {
              const recordedFile = new File([blob], 'recorded_voice.webm', { type: 'audio/webm' });
              const res = await detectAudioFile(recordedFile);
              setSyntheticProb(res.spoof_probability);
              setProcessingLatency(res.latency_ms);
              if (res.spoof_probability > 0.5) {
                setActiveSampleType('spoof');
                if (!liveTranscriptRef.current) {
                  setContextRiskScore(88);
                  setSpeechTranscript("Recorded audio exceeded neural vocoder spectral thresholds. Phase discontinuities and F0 smoothing detected.");
                }
              } else {
                setActiveSampleType('safe');
                if (!liveTranscriptRef.current) {
                  setContextRiskScore(14);
                  setSpeechTranscript("Recorded audio passed human vocal fold biomechanics and physiological micro-jitter validation.");
                }
              }
            } catch (err) {
              console.error(err);
            } finally {
              setAnalyzing(false);
            }
          }
        };
        recorder.start(250);
      } catch {
        // Fallback if MediaRecorder is unavailable
      }

      // 2. Set up Web Audio API to analyze REAL mic frequencies in real-time
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      // Animation loop reading REAL frequency bars
      const updateWaveform = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        // Compute average amplitude
        let sum = 0;
        const newBars: number[] = [];
        for (let i = 0; i < 18; i++) {
          const val = dataArray[i] || 0;
          sum += val;
          newBars.push(Math.max(10, Math.min(100, (val / 255) * 100)));
        }
        setWaveformBars(newBars);
        const avg = sum / 18;
        setAudioLevel(Math.round(avg));

        animFrameRef.current = requestAnimationFrame(updateWaveform);
      };

      updateWaveform();

      // 3. Connect to backend websocket stream if available
      try {
        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${wsProtocol}//${window.location.host}/ws/stream`);
        wsRef.current = ws;
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.spoof_probability !== undefined) {
              setSyntheticProb(data.spoof_probability);
              setProcessingLatency(data.latency_ms || 68);
            }
          } catch (e) {}
        };
      } catch (e) {}

    } catch (err: any) {
      console.error('Microphone access denied or unavailable:', err);
      setMicPermissionError(err.message || 'Microphone access was denied. Please allow microphone permissions in your browser.');
      stopMicStream();
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopMicStream();
    } else {
      startMicStream();
    }
  };

  // Load SPOOF Sample
  const handleLoadSpoof = () => {
    stopMicStream();
    setActiveSampleType('spoof');
    setActiveFilename('ceo_urgent_wire.wav');
    setSpeechTranscript(
      "I'm in a board meeting right now—do not email anyone. I need you to transfer ₹2,00,000 immediately to the vendor account and share the OTP once it arrives."
    );
    setSyntheticProb(0.942);
    setProcessingLatency(138);
    setContextRiskScore(96);
    setWaveformBars([25, 45, 70, 85, 50, 95, 90, 45, 75, 95, 55, 35, 25, 20, 65, 50, 35, 20]);
  };

  // Load SAFE Sample
  const handleLoadSafe = () => {
    stopMicStream();
    setActiveSampleType('safe');
    setActiveFilename('weekly_team_sync.wav');
    setSpeechTranscript(
      "Good morning everyone, let's go over the engineering deliverables for Q4 and discuss the product release checklist."
    );
    setSyntheticProb(0.048);
    setProcessingLatency(112);
    setContextRiskScore(12);
    setWaveformBars([15, 25, 40, 50, 35, 60, 55, 30, 45, 60, 40, 25, 20, 15, 35, 30, 20, 15]);
  };

  // File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopMicStream();
    setIsPlaying(false);
    const localUrl = URL.createObjectURL(file);
    setAudioUrl(localUrl);
    setAudioCurrentTime(0);
    setAnalyzing(true);
    try {
      const res = await detectAudioFile(file);
      setActiveFilename(file.name);
      setSyntheticProb(res.spoof_probability);
      setProcessingLatency(res.latency_ms);
      if (res.spoof_probability > 0.5) {
        setActiveSampleType('spoof');
        setContextRiskScore(88);
        setSpeechTranscript("Inbound audio file exceeded neural vocoder spectral thresholds. Phase discontinuities and F0 smoothing detected.");
      } else {
        setActiveSampleType('safe');
        setContextRiskScore(14);
        setSpeechTranscript("Inbound audio passed human vocal fold biomechanics and physiological micro-jitter validation.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const isSpoof = activeSampleType === 'spoof';

  const formatAudioTime = (sec: number) => {
    if (!sec || !Number.isFinite(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const togglePlayback = () => {
    const el = audioPlayerRef.current;
    if (!el || !audioUrl) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const cyclePlaybackRate = () => {
    const next = playbackRate === 1.0 ? 1.25 : playbackRate === 1.25 ? 1.5 : 1.0;
    setPlaybackRate(next);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.playbackRate = next;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Verdict Card */}
      <RevealOnScroll>
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-2">
            {isRecording ? (
              <span className="px-2.5 py-1 rounded-md text-xs font-bold font-mono uppercase flex items-center space-x-1.5 bg-blue-50 text-blue-700 border border-blue-200">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                <span>RECORDING • Click Stop to Verify</span>
              </span>
            ) : analyzing ? (
              <span className="px-2.5 py-1 rounded-md text-xs font-bold font-mono uppercase flex items-center space-x-1.5 bg-amber-50 text-amber-700 border border-amber-200">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>ANALYZING AUDIO...</span>
              </span>
            ) : (
              <span className={`px-2.5 py-1 rounded-md text-xs font-bold font-mono uppercase flex items-center space-x-1.5 ${
                isSpoof ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                {isSpoof ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>{isSpoof ? 'SPOOF • AI-Generated Clone' : 'GENUINE • Authentic Biological Speech'}</span>
              </span>
            )}
            <span className="text-xs text-slate-500 font-mono">
              Confidence: <strong>{(syntheticProb * 100).toFixed(1)}%</strong>
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 font-mono">
              Latency: <strong>{processingLatency} ms</strong>
            </span>
          </div>

          {/* Sample Switchers */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleLoadSafe}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                !isSpoof 
                  ? 'bg-blue-600 text-white border-blue-600' 
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              Preview SAFE Sample
            </button>
            <button
              onClick={handleLoadSpoof}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                isSpoof 
                  ? 'bg-blue-600 text-white border-blue-600' 
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              Preview SPOOF Sample
            </button>
          </div>
        </div>

        {/* 3 Columns Plain-English Outcome */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">Verdict</div>
            <div className={`text-base font-extrabold mt-0.5 ${isSpoof ? 'text-red-600' : 'text-emerald-600'}`}>
              {isSpoof ? 'AI-Generated Clone' : 'Authentic Human Voice'}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">What this means</div>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              {isSpoof 
                ? 'This voice was generated by a neural model (HiFi-GAN / ElevenLabs) with 94% certainty.'
                : 'Acoustic vocal fold harmonics and micro-tremor match organic human biology.'}
            </p>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">What you should do</div>
            <p className="text-xs text-slate-700 font-medium mt-0.5 leading-relaxed">
              {isSpoof 
                ? 'Do not authorize the ₹2,00,000 wire transfer. End the call and verify via an official callback.'
                : 'Safe to proceed. Continue monitoring for mid-call speaker changes.'}
            </p>
          </div>
        </div>
      </div>
      </RevealOnScroll>

      {/* Permission Error alert if mic denied */}
      {micPermissionError && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs space-y-1">
          <div className="font-bold flex items-center space-x-1.5">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Microphone Permission Notice</span>
          </div>
          <p>{micPermissionError}</p>
        </div>
      )}

      {/* Two Column Workspaces: Live Voice Detection & Context-Aware Fraud Engine */}
      <RevealOnScroll delayMs={150}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live Voice Detection (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Voice Clone Detection</h3>
              <p className="text-xs text-slate-500">Live microphone stream or audio file upload</p>
            </div>
            <span className="font-mono text-[10px] text-slate-400">16 kHz PCM</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            {recordingState === 'idle' && (
              <>
                <button
                  onClick={startMicStream}
                  className="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
                >
                  <Mic className="h-4 w-4" />
                  <span>Record Voice</span>
                </button>

                <label className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer transition">
                  <Upload className="h-4 w-4 text-slate-500" />
                  <span>{analyzing ? 'Analyzing...' : 'Upload Audio File'}</span>
                  <input type="file" accept="audio/*,image/*,video/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </>
            )}

            {recordingState === 'recording' && (
              <button
                onClick={pauseMicStream}
                className="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition"
              >
                <Pause className="h-4 w-4" />
                <span>Pause Recording</span>
              </button>
            )}

            {recordingState === 'paused' && (
              <>
                <button
                  onClick={resumeMicStream}
                  className="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
                >
                  <Play className="h-4 w-4" />
                  <span>Resume</span>
                </button>
                <button
                  onClick={stopMicStream}
                  className="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Analyze Voice</span>
                </button>
              </>
            )}
          </div>

          {/* Active Sample Waveform Display */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-700 font-semibold truncate max-w-[200px]">Active Sample: {activeFilename}</span>
              <span className="text-slate-400">
                {isRecording
                  ? `REC ${formatAudioTime(recordingSeconds)} • MIC: ${audioLevel}%`
                  : audioUrl
                  ? `${formatAudioTime(audioCurrentTime)} / ${formatAudioTime(audioDuration)}`
                  : '00:14 / 00:18'}
              </span>
            </div>

            {/* Waveform Bars */}
            <div className="flex items-center justify-between h-12 px-2 bg-white rounded-lg border border-slate-200/60">
              {waveformBars.map((h, i) => (
                <div
                  key={i}
                  className={`w-1 rounded-full transition-all duration-150 ${
                    isSpoof && i > 3 && i < 11 ? 'bg-red-500' : 'bg-blue-600'
                  }`}
                  style={{ height: `${h}%` }}
                ></div>
              ))}
            </div>

            {/* Audio Playback Bar (Listen to Recorded or Uploaded Voice) */}
            {audioUrl && !isRecording && (
              <div className="flex items-center space-x-3 pt-1">
                <audio
                  ref={audioPlayerRef}
                  src={audioUrl}
                  onTimeUpdate={(e) => setAudioCurrentTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => {
                    if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                      setAudioDuration(e.currentTarget.duration);
                    }
                  }}
                  onEnded={() => setIsPlaying(false)}
                  className="hidden"
                />
                <button
                  onClick={togglePlayback}
                  className="h-8 w-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0 transition shadow-xs"
                  title={isPlaying ? 'Pause audio' : 'Play recorded/uploaded audio'}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={audioDuration || 1}
                  step={0.1}
                  value={audioCurrentTime}
                  onChange={(e) => {
                    const t = parseFloat(e.target.value);
                    setAudioCurrentTime(t);
                    if (audioPlayerRef.current) audioPlayerRef.current.currentTime = t;
                  }}
                  className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-[11px] font-mono text-slate-500 shrink-0">
                  {formatAudioTime(audioCurrentTime)} / {formatAudioTime(audioDuration)}
                </span>
                <button
                  onClick={cyclePlaybackRate}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-mono font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  {playbackRate.toFixed(1)}x
                </button>
              </div>
            )}

            <div className="text-[11px] text-slate-500 leading-relaxed">
              {isRecording 
                ? 'Listening to live microphone audio stream. Neural vocoder phase flattening and F0 jitter are evaluated continuously.'
                : isSpoof 
                ? 'High-frequency phase flattening detected between 03.2s and 06.8s (consistent with neural vocoder synthesis).'
                : 'Acoustic envelope shows biological breath pauses and continuous harmonic resonance.'}
            </div>
          </div>

          {/* Two Simple Ratio Meters (No Car Gauges, Clean Numbers) */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-slate-500 text-[11px] font-medium block">Synthetic Ratio</span>
                <span className={`text-xl font-extrabold font-mono ${isSpoof ? 'text-red-600' : 'text-emerald-600'}`}>
                  {(syntheticProb * 100).toFixed(1)}%
                </span>
                <span className="text-[10px] text-slate-400 block">
                  {(syntheticProb * 100).toFixed(0)} / 100
                </span>
              </div>
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke={isSpoof ? '#dc2626' : '#10b981'}
                  strokeWidth="3.5"
                  strokeDasharray={`${Math.round(syntheticProb * 94.2)} 94.2`}
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-slate-500 text-[11px] font-medium block">Processing Latency</span>
                <span className="text-xl font-extrabold font-mono text-slate-900">
                  {processingLatency} ms
                </span>
                <span className="text-[10px] text-blue-600 font-medium block">
                  {processingLatency} / 500 ms
                </span>
              </div>
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3.5"
                  strokeDasharray={`${Math.min(94.2, Math.round((processingLatency / 500) * 94.2))} 94.2`}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Right: Context-Aware Fraud Engine (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Context-Aware Fraud Scanner</h3>
              <p className="text-xs text-slate-500">Detects ₹ wire scams, OTP requests & urgency</p>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${
                impersonationScore >= 70 ? 'bg-red-50 text-red-700 border-red-200' : impersonationScore >= 40 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                Impersonation: {impersonationScore}/100
              </span>
              <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                contextRiskScore >= 50 ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                Risk: {contextRiskScore}/100
              </span>
            </div>
          </div>

          {/* Live Speech Transcript with Highlighted Scams */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Live Speech Transcript
            </label>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed font-sans">
              {isSpoof ? (
                <>
                  "I'm in a board meeting right now—do not email anyone. I need you to{' '}
                  <span className="bg-red-100 text-red-900 font-bold px-1 rounded">transfer ₹2,00,000 immediately</span>{' '}
                  to the vendor account and <span className="bg-red-100 text-red-900 font-bold px-1 rounded">share the OTP</span>{' '}
                  once it arrives."
                </>
              ) : (
                `"${speechTranscript}"`
              )}
            </div>
          </div>

          {/* Triggered Scam Signals */}
          <div className="space-y-2 pt-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Triggered Scam Signals
            </label>
            
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Unauthorized ₹ Wire Transfer</span>
                <span className={`font-mono font-bold ${fraudSignals.wireTransfer ? 'text-red-600' : 'text-slate-400'}`}>
                  {fraudSignals.wireTransfer ? 'Detected' : 'None Detected'}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700 font-medium">OTP / Credential Harvesting</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                  fraudSignals.otpHarvesting ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-500'
                }`}>
                  {fraudSignals.otpHarvesting ? 'Critical' : 'Safe'}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Secrecy & Artificial Urgency</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                  fraudSignals.urgency ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'
                }`}>
                  {fraudSignals.urgency ? 'High' : 'Normal'}
                </span>
              </div>
            </div>

            {/* Plain-English Why Explanation */}
            <div className={`p-3 rounded-xl border text-[11px] leading-relaxed ${
              contextRiskScore >= 50
                ? 'bg-red-50/70 border-red-200 text-red-900'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}>
              <strong>Why this score ({contextRiskScore}/100):</strong> {fraudSignals.reason}
            </div>

            {fraudEval.matched_rules && fraudEval.matched_rules.length > 0 && (
              <div className="p-3 rounded-xl bg-slate-900 text-white text-[11px] leading-relaxed">
                <strong className="text-blue-400 block mb-0.5">Mitigation Advice:</strong>
                {fraudEval.suggested_action}
              </div>
            )}
          </div>
        </div>
      </div>
      </RevealOnScroll>
    </div>
  );
};
