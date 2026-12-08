import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  Radio,
  ShieldAlert,
  UserCheck,
  Database,
  Video,
  Mic,
  ChevronDown,
  Lock,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import Orb from './Orb';

interface LandingPageProps {
  onEnterDashboard: (initialTab?: string) => void;
}

interface SectionInfo {
  id: string;
  label: string;
  subtitle: string;
}

const SECTIONS: SectionInfo[] = [
  { id: 'overview', label: 'Overview', subtitle: 'Real-time voice & video defense' },
  { id: 'about', label: 'About Us', subtitle: 'Zero-biometric deepfake protection' },
  { id: 'detection', label: 'Live Detection', subtitle: 'Mic, upload & WebSocket streaming' },
  { id: 'security', label: 'Fraud & Security', subtitle: 'Scam alerts, liveness & blockchain' }
];

const RevealOnScroll: React.FC<{ children: React.ReactNode; delayMs?: number; className?: string }> = ({
  children,
  delayMs = 0,
  className = ''
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-1000 ease-out transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterDashboard }) => {
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [navExpanded, setNavExpanded] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);

  // Track which section is currently in view as the user scrolls
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    SECTIONS.forEach(sec => {
      const el = document.getElementById(sec.id);
      if (!el) return;
      const obs = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              setActiveSection(sec.id);
            }
          });
        },
        { threshold: 0.4 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach(o => o.disconnect());
  }, []);

  // Close expanded Dynamic Island navbar when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setNavExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToSection = (id: string) => {
    setNavExpanded(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const currentSectionObj = SECTIONS.find(s => s.id === activeSection) || SECTIONS[0];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-100 overflow-x-hidden">
      {/* Top Floating Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between pointer-events-none">
        {/* Left: Brand Pill */}
        <div className="pointer-events-auto flex items-center space-x-2.5 bg-white/90 backdrop-blur-md border border-slate-200/80 px-4 py-2 rounded-full shadow-sm">
          <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-xs">
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900">VERO</span>
          <span className="text-[11px] text-slate-400 font-serif italic hidden sm:inline">Veritas in Voce</span>
        </div>

        {/* Center: Dynamic Island Expandable Navbar */}
        <div ref={navRef} className="pointer-events-auto relative flex flex-col items-center">
          <button
            onClick={() => setNavExpanded(prev => !prev)}
            className="bg-slate-950 text-white px-4 py-2 rounded-full shadow-lg border border-slate-800/80 flex items-center space-x-3 hover:bg-slate-900 transition-all duration-300 min-w-[210px] justify-between"
            aria-expanded={navExpanded}
            aria-label="Toggle section navigation"
          >
            <div className="flex items-center space-x-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 animate-pulse"></span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">NOW</span>
              <span
                key={currentSectionObj.id}
                className="text-xs font-semibold text-white animate-in fade-in slide-in-from-bottom-1 duration-300"
              >
                {currentSectionObj.label}
              </span>
            </div>
            <ChevronDown
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-300 ${
                navExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Expanded Dropdown Menu */}
          {navExpanded && (
            <div className="mt-2 w-72 bg-slate-950/95 backdrop-blur-xl text-white rounded-2xl shadow-2xl border border-slate-800 p-2 space-y-1 animate-in fade-in zoom-in-95 duration-200">
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                Jump to Section
              </div>
              {SECTIONS.map(sec => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => scrollToSection(sec.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-all ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                        : 'hover:bg-slate-900 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{sec.label}</div>
                      <div className="text-[10px] text-slate-400">{sec.subtitle}</div>
                    </div>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-blue-400"></span>}
                  </button>
                );
              })}
              <div className="pt-1 border-t border-slate-800">
                <button
                  onClick={() => onEnterDashboard('overview')}
                  className="w-full px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition"
                >
                  <span>Open Full Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Get Started Pill */}
        <button
          onClick={() => onEnterDashboard('overview')}
          className="pointer-events-auto bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold tracking-wider uppercase px-5 py-2.5 rounded-full shadow-md transition flex items-center space-x-2"
        >
          <span>Get Started</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </header>

      {/* SECTION 1: OVERVIEW (HERO) */}
      <section
        id="overview"
        className="min-h-screen pt-28 pb-16 px-6 max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12"
      >
        {/* Left Copy */}
        <div className="lg:w-1/2 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center space-x-2 text-[11px] font-mono uppercase tracking-widest text-slate-500">
            <span>VERO</span>
            <span>•</span>
            <span>VOICE CLONE & DEEPFAKE DEFENSE</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.08]">
            The trust layer between every voice and your team.
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
            VERO inspects live microphone streams, uploaded audio, and video calls in under 2 seconds—detecting AI
            voice clones, financial wire scams, and deepfake impersonation without storing personal biometrics.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onEnterDashboard('overview')}
              className="bg-slate-950 hover:bg-slate-800 text-white px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg transition flex items-center space-x-2"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => onEnterDashboard('inspection')}
              className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 px-6 py-3.5 rounded-full text-xs font-semibold shadow-xs transition flex items-center space-x-2"
            >
              <Mic className="h-4 w-4 text-blue-600" />
              <span>Try Live Detection</span>
            </button>
          </div>
        </div>

        {/* Right: Interactive WebGL2 Orb */}
        <div className="lg:w-1/2 relative flex items-center justify-center">
          <div className="relative w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] flex items-center justify-center">
            {/* Subtle dashed orbital ring */}
            <div className="absolute inset-4 rounded-full border border-dashed border-slate-300/80 pointer-events-none"></div>
            <div className="absolute inset-10 rounded-full border border-red-300/40 pointer-events-none"></div>

            {/* WebGL2 Orb */}
            <div className="w-72 h-72 sm:w-88 sm:h-88 rounded-full overflow-hidden">
              <Orb
                colors={['#2563eb', '#4cc2e9', '#101499']}
                backgroundColor="#f8fafc"
                size={1.05}
                glow={1.1}
                wobble={1.1}
                hoverIntensity={1.2}
                followCursor={true}
                clickPulse={true}
              />
            </div>

            {/* Floating Callout 1 */}
            <div className="absolute top-6 left-0 sm:-left-4 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl px-3.5 py-2.5 shadow-md max-w-[175px] pointer-events-none">
              <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">VOICE STREAM</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">"Analyzing 16kHz PCM..."</div>
            </div>

            {/* Floating Callout 2 */}
            <div className="absolute top-14 right-0 sm:-right-4 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl px-3.5 py-2.5 shadow-md max-w-[175px] pointer-events-none">
              <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">DETECTION</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">Neural Vocoder Check</div>
            </div>

            {/* Floating Callout 3 */}
            <div className="absolute bottom-8 right-2 sm:right-0 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl px-3.5 py-2.5 shadow-md max-w-[175px] pointer-events-none">
              <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">PROOF</div>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">SHA-256 Sepolia</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT US */}
      <section id="about" className="py-24 px-6 max-w-6xl mx-auto border-t border-slate-200/70">
        <RevealOnScroll>
          <div className="max-w-2xl space-y-3 mb-12">
            <span className="text-[11px] font-mono uppercase tracking-widest text-blue-600 font-bold">
              About VERO (SIH26104)
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Built to stop AI impersonation before money or data leaves.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Modern voice cloning takes less than 5 seconds of sample audio. VERO combines acoustic ML, real-time
              transcript fraud rules, and zero-biometric privacy so anyone can verify a caller instantly.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <RevealOnScroll delayMs={100}>
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-3 shadow-xs h-full">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Zero-Biometric Storage</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Audio and video stay in volatile memory only. No raw voiceprints or facial recordings are ever saved.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={200}>
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-3 shadow-xs h-full">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Plain-English Verdicts</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Instead of confusing raw charts, VERO tells you clearly: is it a human or an AI clone, and what to do next.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={300}>
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-3 shadow-xs h-full">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">142 ms Real-Time Speed</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Powered by FastAPI WebSockets and spectral/pitch ML classifiers for instant feedback during live calls.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* SECTION 3: LIVE DETECTION */}
      <section id="detection" className="py-24 px-6 max-w-6xl mx-auto border-t border-slate-200/70">
        <RevealOnScroll>
          <div className="bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                <Radio className="h-3.5 w-3.5" />
                <span>Core Module • Live Detection</span>
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Record live mic or upload any audio clip.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Stream 16 kHz PCM audio directly from your microphone or drop a `.wav` / `.mp3` file. VERO inspects
                neural vocoder phase flattening, pitch smoothness, and spectral cutoffs in real time.
              </p>
              <button
                onClick={() => onEnterDashboard('inspection')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-xs font-bold transition inline-flex items-center space-x-2"
              >
                <span>Open Live Inspection Hub</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                <span>LIVE WAVEFORM</span>
                <span className="text-emerald-600 font-bold">16 kHz PCM</span>
              </div>
              <div className="flex items-center justify-between h-16 px-3 bg-white rounded-xl border border-slate-200/80">
                {[30, 55, 80, 45, 90, 65, 40, 85, 95, 50, 35, 70, 60, 25].map((h, i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full ${i > 4 && i < 10 ? 'bg-red-500' : 'bg-blue-600'}`}
                    style={{ height: `${h}%` }}
                  ></div>
                ))}
              </div>
              <div className="text-xs text-slate-600">
                Detects <strong className="text-slate-900">ElevenLabs, RVC & HiFi-GAN</strong> synthesis artifacts.
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* SECTION 4: FRAUD & SECURITY */}
      <section id="security" className="py-24 px-6 max-w-6xl mx-auto border-t border-slate-200/70">
        <RevealOnScroll>
          <div className="max-w-2xl space-y-2 mb-10">
            <span className="text-[11px] font-mono uppercase tracking-widest text-indigo-600 font-bold">
              Complete Defense Suite
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Everything included in the VERO Dashboard.
            </h2>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <RevealOnScroll delayMs={100}>
            <div
              onClick={() => onEnterDashboard('alerts')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-6 space-y-2 cursor-pointer transition shadow-xs"
            >
              <div className="flex items-center space-x-2.5 text-sm font-bold text-slate-900">
                <ShieldAlert className="h-4 w-4 text-red-600" />
                <span>Context-Aware Fraud & Alerts</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Scans speech transcripts for wire transfers, OTP requests, CEO urgency, and digital arrest scams.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={150}>
            <div
              onClick={() => onEnterDashboard('identity')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-6 space-y-2 cursor-pointer transition shadow-xs"
            >
              <div className="flex items-center space-x-2.5 text-sm font-bold text-slate-900">
                <UserCheck className="h-4 w-4 text-blue-600" />
                <span>Identity & 60s Challenge Phrase</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Issues a live 60-second challenge phrase to defeat pre-recorded clips and tracks mid-call speaker swaps.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={200}>
            <div
              onClick={() => onEnterDashboard('multimodal')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-6 space-y-2 cursor-pointer transition shadow-xs"
            >
              <div className="flex items-center space-x-2.5 text-sm font-bold text-slate-900">
                <Video className="h-4 w-4 text-indigo-600" />
                <span>Multimodal Video + Lip-Sync</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Checks live webcam feeds for facial warping, blink cadence, and phoneme lip-sync lag with floating PIP.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={250}>
            <div
              onClick={() => onEnterDashboard('audit')}
              className="bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-6 space-y-2 cursor-pointer transition shadow-xs"
            >
              <div className="flex items-center space-x-2.5 text-sm font-bold text-slate-900">
                <Database className="h-4 w-4 text-emerald-600" />
                <span>Blockchain Audit & Compliance</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Seals tamper-proof SHA-256 verification receipts on Ethereum Sepolia for court-admissible audit trails.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-slate-200/80 text-center text-xs text-slate-500">
        VERO • Veritas in Voce — SIH26104 Deepfake & Voice Clone Defense Platform
      </footer>
    </div>
  );
};
