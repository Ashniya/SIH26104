import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Filter,
  ShieldAlert,
  ExternalLink,
  Lock,
  Search,
  Zap,
  ShieldCheck,
  SlidersHorizontal,
  PlusCircle,
  BookOpen,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { sessionStore, SecurityAlert } from '../services/sessionStore';
import {
  analyzeContextualRisk,
  ContextualRiskResult,
  DEFAULT_FRAUD_RULES,
  FraudRuleDefinition,
  getFraudRules,
} from '../services/api';

interface SecurityAlertsViewProps {
  alerts: SecurityAlert[];
  onOpenSession: (sessionId: string) => void;
}

const PRESET_SCENARIOS = [
  {
    id: 'ceo-wire',
    label: 'CEO ₹2L Wire Transfer',
    badge: 'CRITICAL',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    claim: 'CEO Executive Office',
    spoof: 0.94,
    transcript:
      'I am calling on behalf of the CEO. I have changed my phone number due to an emergency board meeting. Do not email anyone—transfer ₹2 lakh immediately via RTGS wire transfer to the new vendor account.',
    summary: 'Cloned executive voice + urgent RTGS transfer.',
  },
  {
    id: 'digital-arrest',
    label: 'Digital Arrest + OTP',
    badge: 'CRITICAL',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    claim: 'Cyber Crime Officer',
    spoof: 0.88,
    transcript:
      'This is Cyber Crime Branch. Your Aadhaar is linked to money laundering and you are under digital arrest. Stay on the video call and read out the OTP immediately to clear your arrest warrant.',
    summary: 'Fake police extortion + OTP harvesting.',
  },
  {
    id: 'human-coercion',
    label: 'Human Voice Coercion',
    badge: 'HIGH',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    claim: 'RBI Vigilance Desk',
    spoof: 0.08,
    transcript:
      'Calling from Reserve Bank compliance. You face digital arrest unless you verify your account—share the OTP and initiate an urgent NEFT transfer right now.',
    summary: 'Real voice (8% spoof) caught by keyword rules.',
  },
  {
    id: 'benign',
    label: 'Routine Team Sync',
    badge: 'SAFE',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    claim: 'Engineering Manager',
    spoof: 0.04,
    transcript:
      'Good morning team, let us review the sprint retrospective notes and confirm the deployment checklist for tomorrow morning.',
    summary: 'Benign team call with zero risk triggers.',
  },
];

const RULE_SHORT_LABELS: Record<string, string> = {
  'RULE-WIRE-TRANSFER': 'Wire Transfer',
  'RULE-OTP-HARVEST': 'OTP / Credentials',
  'RULE-CEO-IMPERSONATION': 'CEO Impersonation',
  'RULE-DIGITAL-ARREST': 'Digital Arrest',
  'RULE-CONFIDENTIAL-EXFIL': 'Data Exfiltration',
};

function highlightTranscript(text: string, phrases: string[]): React.ReactNode {
  if (!phrases || phrases.length === 0) return text;
  const escaped = phrases
    .filter((p) => p && p !== 'general urgency / financial prompt')
    .sort((a, b) => b.length - a.length)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) => {
    const isMatch = escaped.some((pattern) => new RegExp(`^${pattern}$`, 'i').test(part));
    if (isMatch) {
      return (
        <mark
          key={i}
          className="bg-red-100 text-red-900 font-semibold px-1 py-0.5 rounded border border-red-200/80"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function getScoreTone(score: number) {
  if (score >= 0.75) {
    return {
      text: 'text-red-600',
      bar: 'bg-red-500',
      badge: 'bg-red-50 text-red-700 border-red-200',
      label: 'Critical',
    };
  }
  if (score >= 0.5) {
    return {
      text: 'text-amber-600',
      bar: 'bg-amber-500',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      label: 'High',
    };
  }
  if (score >= 0.3) {
    return {
      text: 'text-blue-600',
      bar: 'bg-blue-500',
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      label: 'Medium',
    };
  }
  return {
    text: 'text-emerald-600',
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    label: 'Low',
  };
}

export const SecurityAlertsView: React.FC<SecurityAlertsViewProps> = ({ alerts, onOpenSession }) => {
  const [activeSection, setActiveSection] = useState<'alerts' | 'simulator' | 'rules'>('alerts');
  const [selectedAlertId, setSelectedAlertId] = useState<string>(() => alerts[0]?.id || '');

  // Triage filters
  const [activeStatusTab, setActiveStatusTab] = useState<'All' | 'Active' | 'Under Review' | 'Resolved'>('All');
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [filterRule, setFilterRule] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Fraud Engine Simulator state
  const [callerClaim, setCallerClaim] = useState<string>(PRESET_SCENARIOS[0].claim);
  const [spoofProbability, setSpoofProbability] = useState<number>(PRESET_SCENARIOS[0].spoof);
  const [transcript, setTranscript] = useState<string>(PRESET_SCENARIOS[0].transcript);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [dispatchedBanner, setDispatchedBanner] = useState<string | null>(null);
  const [fraudRules, setFraudRules] = useState<FraudRuleDefinition[]>(() =>
    DEFAULT_FRAUD_RULES.map(({ regex: _regex, ...rest }) => rest)
  );
  const [engineResult, setEngineResult] = useState<ContextualRiskResult | null>(null);

  useEffect(() => {
    getFraudRules().then(setFraudRules).catch(() => {});
    analyzeContextualRisk(PRESET_SCENARIOS[0].transcript, PRESET_SCENARIOS[0].spoof, PRESET_SCENARIOS[0].claim)
      .then(setEngineResult)
      .catch(() => {});
  }, []);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return alerts.filter((alert) => {
      if (activeStatusTab !== 'All' && alert.status !== activeStatusTab) return false;
      if (filterSeverity !== 'All' && alert.severity !== filterSeverity) return false;
      if (filterRule !== 'All' && !(alert.triggeredRules || []).includes(filterRule)) return false;
      if (q) {
        const hay = [
          alert.id,
          alert.sessionId,
          alert.title,
          alert.detectionReason,
          alert.transcriptSnippet || '',
          ...(alert.flaggedPhrases || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [alerts, activeStatusTab, filterSeverity, filterRule, searchQuery]);

  // Keep a valid selected alert in sync with the filtered list
  useEffect(() => {
    if (filteredAlerts.length > 0 && !filteredAlerts.some((a) => a.id === selectedAlertId)) {
      setSelectedAlertId(filteredAlerts[0].id);
    }
  }, [filteredAlerts, selectedAlertId]);

  const selectedAlert = filteredAlerts.find((a) => a.id === selectedAlertId) || filteredAlerts[0] || null;

  const activeAlertsCount = alerts.filter((a) => a.status === 'Active').length;
  const peakImpersonationScore = alerts.reduce(
    (max, a) => Math.max(max, a.impersonationRiskScore ?? (a.severity === 'Critical' ? 0.92 : 0.78)),
    0
  );

  const handleRunFraudEngine = async (dispatchAlert: boolean) => {
    setAnalyzing(true);
    setDispatchedBanner(null);
    try {
      const res = await analyzeContextualRisk(transcript, spoofProbability, callerClaim, dispatchAlert);
      setEngineResult(res);

      if (dispatchAlert && Math.max(res.impersonation_risk_score, res.composite_risk_score) >= 0.3) {
        const peak = Math.max(res.impersonation_risk_score, res.composite_risk_score);
        const severity: SecurityAlert['severity'] =
          peak >= 0.75 ? 'Critical' : peak >= 0.5 ? 'High' : 'Medium';
        const newAlertId = res.generated_alert_id || `ALT-${Math.floor(1051 + Math.random() * 8900)}`;
        const newSessionId = `SES-${Math.floor(94830 + Math.random() * 1000)}`;

        sessionStore.addAlert({
          id: newAlertId,
          severity,
          sessionId: newSessionId,
          timestamp: new Date().toISOString(),
          title:
            res.matched_rules && res.matched_rules.length > 0
              ? res.matched_rules[0].category
              : 'Contextual Fraud Engine Alert',
          detectionReason: res.explanation,
          recommendedAction: res.suggested_action,
          mitigationSteps: res.mitigation_steps,
          status: 'Active',
          category:
            res.matched_rules && res.matched_rules.length > 0
              ? 'Financial Coercion'
              : 'Synthetic Voice',
          impersonationRiskScore: res.impersonation_risk_score,
          syntheticVoiceScore: res.synthetic_voice_score,
          intentRiskScore: res.intent_risk_score,
          triggeredRules: (res.matched_rules || []).map((r) => r.rule_id),
          flaggedPhrases: res.flagged_phrases,
          transcriptSnippet: transcript,
          callerClaim,
        });

        setSelectedAlertId(newAlertId);
        setDispatchedBanner(`Alert ${newAlertId} added to Incident Alerts.`);
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectPreset = async (preset: (typeof PRESET_SCENARIOS)[number]) => {
    setTranscript(preset.transcript);
    setCallerClaim(preset.claim);
    setSpoofProbability(preset.spoof);
    setDispatchedBanner(null);
    const res = await analyzeContextualRisk(preset.transcript, preset.spoof, preset.claim, false);
    setEngineResult(res);
  };

  const handleStatusChange = (alertId: string, newStatus: SecurityAlert['status']) => {
    sessionStore.updateAlertStatus(alertId, newStatus);
  };

  const impTone = getScoreTone(engineResult?.impersonation_risk_score ?? 0);

  return (
    <div className="space-y-5">
      {/* Clean Header with Segmented Tabs */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              INCIDENT RESPONSE
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 font-mono">
              {activeAlertsCount} Active
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 font-mono">
              Peak Impersonation: {Math.round(peakImpersonationScore * 100)}/100
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Security Alerts &amp; Fraud Engine
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Triage impersonation incidents, review mitigation guidance, or test transcript rules (wire transfer, OTP, CEO, digital arrest).
          </p>
        </div>

        {/* Clean 3-Tab Switcher */}
        <div className="flex items-center space-x-1 p-1 bg-slate-100 rounded-xl text-xs shrink-0 self-start lg:self-center">
          <button
            onClick={() => setActiveSection('alerts')}
            className={`px-3.5 py-2 rounded-lg font-semibold transition ${
              activeSection === 'alerts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Incident Alerts ({alerts.length})
          </button>
          <button
            onClick={() => setActiveSection('simulator')}
            className={`px-3.5 py-2 rounded-lg font-semibold transition flex items-center space-x-1.5 ${
              activeSection === 'simulator'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-blue-600" />
            <span>Fraud Engine Tester</span>
          </button>
          <button
            onClick={() => setActiveSection('rules')}
            className={`px-3.5 py-2 rounded-lg font-semibold transition ${
              activeSection === 'rules'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Keyword Rules ({fraudRules.length})
          </button>
        </div>
      </div>

      {/* SECTION 1: INCIDENT ALERTS (MASTER-DETAIL TRIAGE QUEUE) */}
      {activeSection === 'alerts' && (
        <div className="space-y-4">
          {/* Single Unified Filter Bar */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
              <div className="relative flex-1 max-w-xs">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search alert, OTP, CEO, digital arrest..."
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-700 font-medium bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>

              <select
                value={filterRule}
                onChange={(e) => setFilterRule(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-700 font-medium bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="All">All Keyword Rules</option>
                {fraudRules.map((r) => (
                  <option key={r.rule_id} value={r.rule_id}>
                    {RULE_SHORT_LABELS[r.rule_id] || r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center space-x-1 p-1 bg-slate-100 rounded-lg">
                {(['All', 'Active', 'Under Review', 'Resolved'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveStatusTab(tab)}
                    className={`px-2.5 py-1 rounded-md font-medium transition ${
                      activeStatusTab === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setActiveSection('simulator')}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition flex items-center space-x-1.5"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>Test Transcript</span>
              </button>
            </div>
          </div>

          {/* Master-Detail 2-Column Workspace */}
          {filteredAlerts.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left (5 cols): Compact Scannable Alert List */}
              <div className="lg:col-span-5 space-y-2.5">
                {filteredAlerts.map((alert) => {
                  const isSelected = selectedAlert?.id === alert.id;
                  const impScore =
                    alert.impersonationRiskScore ??
                    (alert.severity === 'Critical' ? 0.92 : alert.severity === 'High' ? 0.78 : 0.55);
                  const tone = getScoreTone(impScore);

                  return (
                    <button
                      key={alert.id}
                      onClick={() => setSelectedAlertId(alert.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition space-y-2 ${
                        isSelected
                          ? 'bg-blue-50/40 border-blue-500 ring-1 ring-blue-500/20 shadow-xs'
                          : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/50'
                      } ${alert.status === 'Resolved' ? 'opacity-70' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                              alert.severity === 'Critical'
                                ? 'bg-red-100 text-red-800'
                                : alert.severity === 'High'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {alert.severity}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">{alert.id}</span>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                            alert.status === 'Active'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : alert.status === 'Under Review'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {alert.status}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900 leading-snug">
                            {alert.title}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {alert.callerClaim ? `Claimed: ${alert.callerClaim}` : alert.category} •{' '}
                            {new Date(alert.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                        <ChevronRight
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            isSelected ? 'text-blue-600' : 'text-slate-300'
                          }`}
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                        <span className="text-slate-500">Impersonation Risk</span>
                        <span className={`font-mono font-bold ${tone.text}`}>
                          {Math.round(impScore * 100)} / 100
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right (7 cols): Selected Incident Details & Mitigation Advice */}
              {selectedAlert && (
                <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-xs lg:sticky lg:top-24">
                  {/* Detail Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                            selectedAlert.severity === 'Critical'
                              ? 'bg-red-100 text-red-800'
                              : selectedAlert.severity === 'High'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {selectedAlert.severity}
                        </span>
                        <span className="font-mono text-xs text-slate-400">{selectedAlert.id}</span>
                        {selectedAlert.callerClaim && (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                            Claimed: {selectedAlert.callerClaim}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{selectedAlert.title}</h3>
                      <p className="text-xs text-slate-500">
                        Detected {new Date(selectedAlert.timestamp).toLocaleString()} • Session{' '}
                        <span className="font-mono">{selectedAlert.sessionId}</span>
                      </p>
                    </div>

                    <button
                      onClick={() => onOpenSession(selectedAlert.sessionId)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-blue-600 flex items-center space-x-1.5 shrink-0"
                    >
                      <span>Inspect Session</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Separate 3-Score Breakdown */}
                  {(() => {
                    const imp =
                      selectedAlert.impersonationRiskScore ??
                      (selectedAlert.severity === 'Critical' ? 0.92 : 0.78);
                    const tone = getScoreTone(imp);
                    return (
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 font-mono block">
                            Impersonation Risk
                          </span>
                          <div className={`text-lg font-extrabold font-mono ${tone.text}`}>
                            {Math.round(imp * 100)}
                            <span className="text-xs font-normal text-slate-400"> / 100</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div className={`h-full ${tone.bar}`} style={{ width: `${imp * 100}%` }} />
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono block">
                            Voice Clone
                          </span>
                          <div className="text-lg font-extrabold font-mono text-slate-900">
                            {selectedAlert.syntheticVoiceScore !== undefined
                              ? `${Math.round(selectedAlert.syntheticVoiceScore * 100)}%`
                              : '—'}
                          </div>
                          <span className="text-[11px] text-slate-500 block">Acoustic signal</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono block">
                            Transcript Intent
                          </span>
                          <div className="text-lg font-extrabold font-mono text-slate-900">
                            {selectedAlert.intentRiskScore !== undefined
                              ? `${Math.round(selectedAlert.intentRiskScore * 100)} / 100`
                              : '—'}
                          </div>
                          <span className="text-[11px] text-slate-500 block">Keyword rules</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Detection Reason & Transcript Evidence */}
                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1">
                        Why It Triggered
                      </span>
                      <p className="text-slate-700 leading-relaxed">{selectedAlert.detectionReason}</p>
                    </div>

                    {selectedAlert.transcriptSnippet && (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1">
                          Transcript Excerpt
                        </span>
                        &ldquo;
                        {highlightTranscript(
                          selectedAlert.transcriptSnippet,
                          selectedAlert.flaggedPhrases || []
                        )}
                        &rdquo;
                      </div>
                    )}

                    {selectedAlert.triggeredRules && selectedAlert.triggeredRules.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {selectedAlert.triggeredRules.map((ruleId) => (
                          <span
                            key={ruleId}
                            className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-mono font-semibold"
                          >
                            {RULE_SHORT_LABELS[ruleId] || ruleId}
                          </span>
                        ))}
                        {(selectedAlert.flaggedPhrases || []).map((phrase, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-800 text-[11px] font-mono"
                          >
                            &ldquo;{phrase}&rdquo;
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Clear Mitigation Advice Panel */}
                  <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2.5">
                    <div className="flex items-center space-x-1.5 text-xs font-semibold text-blue-400">
                      <ShieldAlert className="h-4 w-4" />
                      <span>Mitigation Advice</span>
                    </div>
                    <p className="text-xs text-slate-100 leading-relaxed font-medium">
                      {selectedAlert.recommendedAction}
                    </p>
                    {selectedAlert.mitigationSteps && selectedAlert.mitigationSteps.length > 0 && (
                      <ol className="space-y-1.5 pt-2 border-t border-slate-800 text-[11px] text-slate-300">
                        {selectedAlert.mitigationSteps.map((step, idx) => (
                          <li key={idx} className="flex items-start space-x-2">
                            <span className="font-mono text-blue-400 font-bold">{idx + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  {/* Triage Action Buttons */}
                  <div className="flex items-center justify-end space-x-2 pt-1">
                    {selectedAlert.status !== 'Resolved' ? (
                      <>
                        {selectedAlert.status !== 'Under Review' && (
                          <button
                            onClick={() => handleStatusChange(selectedAlert.id, 'Under Review')}
                            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                          >
                            Mark Under Review
                          </button>
                        )}
                        <button
                          onClick={() => handleStatusChange(selectedAlert.id, 'Resolved')}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
                        >
                          Resolve Alert
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(selectedAlert.id, 'Active')}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition"
                      >
                        Reopen Alert
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 space-y-2 text-xs">
              <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-500 stroke-[1.5]" />
              <p className="font-semibold text-slate-800">No matching security alerts found.</p>
              <p>Adjust your filters or test a new transcript in the Fraud Engine Tester.</p>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: DEDICATED FRAUD ENGINE TESTER */}
      {activeSection === 'simulator' && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-xs">
          {/* Quick Scenario Presets */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
              1. Pick a sample scenario or enter your own transcript
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PRESET_SCENARIOS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className="text-left p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 transition space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">{preset.label}</span>
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-mono font-bold rounded border ${preset.badgeClass}`}
                    >
                      {preset.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">{preset.summary}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 12-Col Input & Output Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 border-t border-slate-100">
            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Caller Claimed Identity
                  </label>
                  <input
                    type="text"
                    value={callerClaim}
                    onChange={(e) => setCallerClaim(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center space-x-1">
                      <SlidersHorizontal className="h-3 w-3 text-slate-400" />
                      <span>Synthetic Voice Input</span>
                    </label>
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {(spoofProbability * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={spoofProbability}
                    onChange={(e) => setSpoofProbability(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 mt-1.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Call Transcript
                </label>
                <textarea
                  rows={4}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 leading-relaxed"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                  Highlighted Keywords
                </span>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {highlightTranscript(transcript, engineResult?.flagged_phrases || [])}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => handleRunFraudEngine(false)}
                  disabled={analyzing}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition flex items-center justify-center space-x-1.5"
                >
                  <Zap className="h-3.5 w-3.5 text-blue-400" />
                  <span>{analyzing ? 'Evaluating...' : 'Analyze Transcript'}</span>
                </button>
                <button
                  onClick={() => handleRunFraudEngine(true)}
                  disabled={analyzing}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition flex items-center justify-center space-x-1.5"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Evaluate &amp; Add Alert</span>
                </button>
              </div>

              {dispatchedBanner && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{dispatchedBanner}</span>
                  </div>
                  <button
                    onClick={() => setActiveSection('alerts')}
                    className="font-semibold text-emerald-900 underline shrink-0 flex items-center space-x-1"
                  >
                    <span>View Alert</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-4">
              {engineResult && (
                <>
                  {/* Separate Impersonation Risk Score */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 font-mono block">
                          SEPARATE IMPERSONATION INDEX
                        </span>
                        <span className="text-xs font-bold text-slate-900">
                          Impersonation Risk Score
                        </span>
                      </div>
                      <span className={`text-xl font-extrabold font-mono ${impTone.text}`}>
                        {Math.round(engineResult.impersonation_risk_score * 100)}
                        <span className="text-xs text-slate-400 font-normal"> / 100</span>
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${impTone.bar}`}
                        style={{ width: `${engineResult.impersonation_risk_score * 100}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/80 text-xs">
                      <div className="bg-white border border-slate-200/80 rounded-lg p-2.5">
                        <div className="text-[10px] text-slate-500">Transcript Intent</div>
                        <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                          {Math.round(engineResult.intent_risk_score * 100)} / 100
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200/80 rounded-lg p-2.5">
                        <div className="text-[10px] text-slate-500">Acoustic Spoof</div>
                        <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                          {Math.round(engineResult.synthetic_voice_score * 100)}%
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200/80 rounded-lg p-2.5">
                        <div className="text-[10px] text-slate-500">Composite Call</div>
                        <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                          {Math.round(engineResult.composite_risk_score * 100)} / 100
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Triggered Rules */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono block">
                      Triggered Rules ({(engineResult.matched_rules || []).length})
                    </span>
                    {engineResult.matched_rules && engineResult.matched_rules.length > 0 ? (
                      <div className="space-y-2">
                        {engineResult.matched_rules.map((rule) => (
                          <div
                            key={rule.rule_id}
                            className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-slate-900 block">
                                {rule.category}
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {rule.matched_phrases.map((phrase, idx) => (
                                  <span
                                    key={idx}
                                    className="px-1.5 py-0.5 rounded bg-red-50 border border-red-200 text-red-800 text-[10px] font-mono"
                                  >
                                    &ldquo;{phrase}&rdquo;
                                  </span>
                                ))}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase shrink-0 ${
                                rule.severity === 'Critical'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rule.severity}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 text-emerald-800 text-xs flex items-center space-x-2">
                        <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>No high-risk keyword rules triggered.</span>
                      </div>
                    )}
                  </div>

                  {/* Mitigation Playbook */}
                  <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
                    <div className="flex items-center space-x-1.5 text-xs font-semibold text-blue-400">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Mitigation Advice</span>
                    </div>
                    <p className="text-xs text-slate-100 leading-relaxed">
                      {engineResult.suggested_action}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: KEYWORD RULES CATALOG */}
      {activeSection === 'rules' && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <BookOpen className="h-4 w-4 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Active Transcript Keyword Rules</h3>
              <p className="text-xs text-slate-500">
                Every rule pairs keyword triggers with an automated mitigation response.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fraudRules.map((rule) => (
              <div
                key={rule.rule_id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                        rule.severity === 'Critical'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {rule.severity}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{rule.name}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    Weight {(rule.weight * 100).toFixed(0)}%
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{rule.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {rule.sample_keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 text-[11px] font-mono"
                    >
                      {kw}
                    </span>
                  ))}
                </div>

                <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700">
                  <strong className="text-slate-900">Mitigation:</strong> {rule.mitigation_advice}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
