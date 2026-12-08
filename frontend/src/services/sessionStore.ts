// Consolidated Session & Alert Store for VERO SaaS Platform

export interface SessionRecord {
  id: string;
  timestamp: string;
  sessionType: 'Live Microphone' | 'Audio Recording' | 'VoIP Telephony' | 'Video & Viseme';
  source: string;
  syntheticProbability: number;
  impersonationRisk: number;
  classification: 'genuine' | 'synthetic';
  speakerIdentityStatus: 'Matched' | 'Voice Mismatch' | 'Unenrolled';
  speakerName?: string;
  threatCategory?: string;
  status: 'Clean' | 'Investigating' | 'Suspicious' | 'Resolved';
  blockchainHash: string;
  latencyMs: number;
  explanation: string;
}

export interface SecurityAlert {
  id: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  sessionId: string;
  timestamp: string;
  title: string;
  detectionReason: string;
  recommendedAction: string;
  mitigationSteps?: string[];
  status: 'Active' | 'Under Review' | 'Resolved' | 'Dismissed';
  category: 'Synthetic Voice' | 'Speaker Swap' | 'Challenge Failed' | 'Financial Coercion' | 'Face Deepfake';
  impersonationRiskScore?: number;
  syntheticVoiceScore?: number;
  intentRiskScore?: number;
  triggeredRules?: string[];
  flaggedPhrases?: string[];
  transcriptSnippet?: string;
  callerClaim?: string;
}

const INITIAL_SESSIONS: SessionRecord[] = [
  {
    id: 'SES-94812',
    timestamp: '2026-11-24T21:42:10Z',
    sessionType: 'VoIP Telephony',
    source: 'SIP Gateway Trunk 04',
    syntheticProbability: 0.942,
    impersonationRisk: 0.915,
    classification: 'synthetic',
    speakerIdentityStatus: 'Voice Mismatch',
    speakerName: 'Claimed: CEO Office',
    threatCategory: 'High-Value Financial Transfer',
    status: 'Suspicious',
    blockchainHash: '0x3f7a1c849e021947b19284910284719284719204819204819204819204819204',
    latencyMs: 74,
    explanation: 'Vocoder phase reconstruction anomalies and urgent ₹2 lakh RTGS fund exfiltration intent detected.'
  },
  {
    id: 'SES-94808',
    timestamp: '2026-11-24T20:15:22Z',
    sessionType: 'Audio Recording',
    source: 'executive_board_statement.wav',
    syntheticProbability: 0.041,
    impersonationRisk: 0.024,
    classification: 'genuine',
    speakerIdentityStatus: 'Matched',
    speakerName: 'Dr. Rajesh Kumar (Authorized)',
    threatCategory: 'Routine Briefing',
    status: 'Clean',
    blockchainHash: '0x8a19284719284719284719284719284719284719284719284719284719284719',
    latencyMs: 58,
    explanation: 'Acoustic parameters align with biological vocal tract physiology and enrolled speaker acoustic profile.'
  },
  {
    id: 'SES-94799',
    timestamp: '2026-11-24T18:50:04Z',
    sessionType: 'Live Microphone',
    source: 'Treasury Desk Mic In',
    syntheticProbability: 0.887,
    impersonationRisk: 0.860,
    classification: 'synthetic',
    speakerIdentityStatus: 'Voice Mismatch',
    speakerName: 'Unverified Inbound',
    threatCategory: 'Credential / OTP Request',
    status: 'Investigating',
    blockchainHash: '0xc481920481920481920481920481920481920481920481920481920481920481',
    latencyMs: 65,
    explanation: 'Unnatural F0 pitch tremor smoothness characteristic of autoregressive TTS synthesis.'
  },
  {
    id: 'SES-94784',
    timestamp: '2026-11-24T16:22:51Z',
    sessionType: 'Video & Viseme',
    source: 'Zoom Huddle Media Feed',
    syntheticProbability: 0.792,
    impersonationRisk: 0.820,
    classification: 'synthetic',
    speakerIdentityStatus: 'Voice Mismatch',
    speakerName: 'Unknown Participant',
    threatCategory: 'Multimodal Boundary Warping',
    status: 'Suspicious',
    blockchainHash: '0x5b92817294817293817294817293817294817293817294817293817294817293',
    latencyMs: 82,
    explanation: 'Lip-phoneme desynchronization lag (>65ms) paired with corneal specular reflection mismatch.'
  },
  {
    id: 'SES-94770',
    timestamp: '2026-11-24T14:10:15Z',
    sessionType: 'VoIP Telephony',
    source: 'Customer Desk Inbound',
    syntheticProbability: 0.082,
    impersonationRisk: 0.051,
    classification: 'genuine',
    speakerIdentityStatus: 'Matched',
    speakerName: 'Anjali Menon (Verified)',
    threatCategory: 'Standard Support Request',
    status: 'Clean',
    blockchainHash: '0x7e18294719284719284719284719284719284719284719284719284719284719',
    latencyMs: 62,
    explanation: 'Natural respiratory pauses and harmonic phase distribution verified on Indian English accent model.'
  }
];

const INITIAL_ALERTS: SecurityAlert[] = [
  {
    id: 'ALT-1050',
    severity: 'Critical',
    sessionId: 'SES-94818',
    timestamp: '2026-11-25T04:05:12Z',
    title: 'Digital Arrest & OTP Coercion Attempt',
    detectionReason: 'Caller claimed Cyber Crime Branch authority invoking "digital arrest" and demanded immediate OTP disclosure.',
    recommendedAction: 'Digital Arrest Scam Alert: Law enforcement never conducts arrests or settles fines over voice/video calls. Disconnect and report to 1930.',
    mitigationSteps: [
      'Advise recipient immediately that Indian police/CBI/RBI never issue "digital arrest" warrants on voice or video calls.',
      'Block OTP, MPIN, and net-banking credential entry on the active session.',
      'Anchor cryptographic transcript hash to Sepolia ledger and report caller SIP to cybercrime.gov.in (1930).'
    ],
    status: 'Active',
    category: 'Financial Coercion',
    impersonationRiskScore: 0.93,
    syntheticVoiceScore: 0.88,
    intentRiskScore: 0.95,
    triggeredRules: ['RULE-DIGITAL-ARREST', 'RULE-OTP-HARVEST'],
    flaggedPhrases: ['digital arrest', 'cyber crime', 'otp'],
    transcriptSnippet: 'This is Cyber Crime Branch. You are under digital arrest for money laundering; read out the OTP immediately.',
    callerClaim: 'Cyber Crime Officer'
  },
  {
    id: 'ALT-1049',
    severity: 'Critical',
    sessionId: 'SES-94812',
    timestamp: '2026-11-24T21:42:15Z',
    title: 'Synthetic Voice Impersonating Corporate Executive',
    detectionReason: 'Synthesized voice clone with >94% vocoder cutoff requesting ₹2 Lakh RTGS wire transfer to unknown beneficiary.',
    recommendedAction: 'Freeze sensitive bank transfer gateway and initiate out-of-band video identity verification.',
    mitigationSteps: [
      'Place immediate hold on ₹2,00,000 RTGS / wire transfer to unverified vendor account.',
      'Trigger dynamic ephemeral challenge-phrase verification.',
      'Initiate out-of-band callback to CEO registered corporate directory number.'
    ],
    status: 'Active',
    category: 'Financial Coercion',
    impersonationRiskScore: 0.96,
    syntheticVoiceScore: 0.942,
    intentRiskScore: 0.92,
    triggeredRules: ['RULE-WIRE-TRANSFER', 'RULE-CEO-IMPERSONATION'],
    flaggedPhrases: ['ceo', 'changed my phone number', 'transfer ₹2 lakh', 'rtgs'],
    transcriptSnippet: 'I am calling on behalf of the CEO. I changed my phone number—transfer ₹2 lakh immediately via RTGS.',
    callerClaim: 'CEO Executive Office'
  },
  {
    id: 'ALT-1048',
    severity: 'High',
    sessionId: 'SES-94799',
    timestamp: '2026-11-24T18:50:10Z',
    title: 'Speaker Voice Mismatch Mid-Call',
    detectionReason: 'Acoustic centroid deviated sharply from enrolled baseline at second 28; possible voice substitution attack.',
    recommendedAction: 'Issue dynamic challenge phrase to active caller to authenticate human presence.',
    mitigationSteps: [
      'Issue 60-second ephemeral challenge phrase to verify live human presence.',
      'Suspend privileged account modifications until acoustic match >= 85%.'
    ],
    status: 'Active',
    category: 'Speaker Swap',
    impersonationRiskScore: 0.84,
    syntheticVoiceScore: 0.887,
    intentRiskScore: 0.45,
    triggeredRules: ['RULE-OTP-HARVEST'],
    flaggedPhrases: ['verification code'],
    transcriptSnippet: 'Read back the verification code sent to your registered treasury device.',
    callerClaim: 'Treasury Desk Caller'
  },
  {
    id: 'ALT-1047',
    severity: 'High',
    sessionId: 'SES-94784',
    timestamp: '2026-11-24T16:23:00Z',
    title: 'Multimodal Lip-Sync Desynchronization Detected',
    detectionReason: 'Audio phonemes fail to temporally match facial mouth visemes by 72ms on incoming video feed.',
    recommendedAction: 'Flag participant session for administrative review and block elevated privileges.',
    mitigationSteps: [
      'Flag video participant session and disable wire/screen-share approvals.',
      'Require hardware-backed MFA verification before continuing meeting.'
    ],
    status: 'Under Review',
    category: 'Face Deepfake',
    impersonationRiskScore: 0.82,
    syntheticVoiceScore: 0.792,
    intentRiskScore: 0.52,
    triggeredRules: ['RULE-CONFIDENTIAL-EXFIL'],
    flaggedPhrases: ['financial report'],
    transcriptSnippet: 'Please share the quarterly financial report before the board adjourns.',
    callerClaim: 'Board Observer'
  },
  {
    id: 'ALT-1046',
    severity: 'Medium',
    sessionId: 'SES-94760',
    timestamp: '2026-11-24T12:05:40Z',
    title: 'Failed Challenge-Phrase Verification',
    detectionReason: 'Caller response deviated from ephemeral verification token "Azure Falcon 42".',
    recommendedAction: 'Retry verification with fresh cryptographic token or terminate session.',
    mitigationSteps: [
      'Regenerate fresh challenge phrase and monitor acoustic jitter.',
      'Escalate to security desk if second attempt fails.'
    ],
    status: 'Resolved',
    category: 'Challenge Failed',
    impersonationRiskScore: 0.61,
    syntheticVoiceScore: 0.58,
    intentRiskScore: 0.30,
    triggeredRules: [],
    flaggedPhrases: [],
    transcriptSnippet: 'Verification challenge expired before valid response.',
    callerClaim: 'Unverified Inbound'
  }
];

class SessionStore {
  private sessions: SessionRecord[] = [...INITIAL_SESSIONS];
  private alerts: SecurityAlert[] = [...INITIAL_ALERTS];
  private listeners: (() => void)[] = [];

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  getSessions(): SessionRecord[] {
    return [...this.sessions];
  }

  getAlerts(): SecurityAlert[] {
    return [...this.alerts];
  }

  addAlert(alert: SecurityAlert) {
    this.alerts.unshift(alert);
    this.notify();
  }

  addSession(session: SessionRecord) {
    this.sessions.unshift(session);
    if (session.classification === 'synthetic' || session.impersonationRisk > 0.5) {
      const newAlert: SecurityAlert = {
        id: `ALT-${Math.floor(1051 + Math.random() * 8900)}`,
        severity: session.impersonationRisk > 0.8 ? 'Critical' : 'High',
        sessionId: session.id,
        timestamp: session.timestamp,
        title: session.threatCategory || 'Synthetic Voice Detected',
        detectionReason: session.explanation,
        recommendedAction: session.impersonationRisk > 0.8 
          ? 'Initiate dynamic challenge phrase and pause transaction.' 
          : 'Monitor caller identity consistency.',
        status: 'Active',
        category: 'Synthetic Voice',
        impersonationRiskScore: session.impersonationRisk,
        syntheticVoiceScore: session.syntheticProbability,
      };
      this.alerts.unshift(newAlert);
    }
    this.notify();
  }

  updateAlertStatus(alertId: string, status: SecurityAlert['status']) {
    const target = this.alerts.find(a => a.id === alertId);
    if (target) {
      target.status = status;
      this.notify();
      fetch(`/api/alerts/${encodeURIComponent(alertId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }).catch(() => {});
    }
  }
}

export const sessionStore = new SessionStore();
