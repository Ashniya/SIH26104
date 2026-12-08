from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class AudioAnalysisExplanations(BaseModel):
    spectral_cutoff_score: float = Field(..., description="High-frequency vocoder cutoff anomaly [0-1]")
    pitch_jitter_score: float = Field(..., description="F0 micro-tremor smoothness/unnaturalness [0-1]")
    phase_incoherence_score: float = Field(..., description="Waveform phase reconstruction artifact [0-1]")
    biphone_transition_score: float = Field(..., description="Phoneme transition discontinuity [0-1]")
    primary_reason: str
    detailed_reasons: List[str]

class DetectionResponse(BaseModel):
    event_id: str
    timestamp: str
    classification: str # "genuine" or "synthetic"
    spoof_probability: float # 0.0 - 1.0
    confidence: float # 0.0 - 1.0
    risk_level: str # "low", "medium", "high", "critical"
    latency_ms: float
    model_version: str
    explanations: AudioAnalysisExplanations
    blockchain_hash: str
    speaker_consistency_score: Optional[float] = 1.0
    detected_language: Optional[str] = "en-IN"

class MatchedRule(BaseModel):
    rule_id: str
    category: str
    severity: str # "Critical", "High", "Medium", "Low"
    weight: float
    matched_phrases: List[str]
    mitigation_advice: str
    description: str

class FraudRuleDefinition(BaseModel):
    rule_id: str
    name: str
    category: str
    severity: str
    weight: float
    sample_keywords: List[str]
    description: str
    mitigation_advice: str

class ContextualRiskRequest(BaseModel):
    transcript: str
    caller_claim: Optional[str] = "Unknown"
    target_role: Optional[str] = "Employee"
    spoof_probability: Optional[float] = 0.0
    create_alert: Optional[bool] = False
    session_id: Optional[str] = None

class ContextualRiskResponse(BaseModel):
    intent_risk_score: float # 0.0 - 1.0
    impersonation_risk_score: float # Separate identity/authority impersonation score [0.0 - 1.0]
    synthetic_voice_score: float # Acoustic spoof probability [0.0 - 1.0]
    composite_risk_score: float # 0.0 - 1.0
    caller_claim_risk: float = 0.0
    threat_category: str # "Financial Transfer", "Credential Harvesting", "Executive Impersonation", "None"
    flagged_phrases: List[str]
    matched_rules: List[MatchedRule] = []
    suggested_action: str
    mitigation_steps: List[str] = []
    urgency_level: str # "Low", "Medium", "High", "Critical"
    explanation: str
    generated_alert_id: Optional[str] = None

class SecurityAlertModel(BaseModel):
    id: str
    severity: str # "Critical", "High", "Medium", "Low"
    session_id: str
    timestamp: str
    title: str
    category: str
    detection_reason: str
    recommended_action: str
    mitigation_steps: List[str] = []
    status: str # "Active", "Under Review", "Resolved", "Dismissed"
    impersonation_risk_score: float = 0.0
    synthetic_voice_score: float = 0.0
    intent_risk_score: float = 0.0
    triggered_rules: List[str] = []
    flagged_phrases: List[str] = []
    transcript_snippet: Optional[str] = None
    caller_claim: Optional[str] = None

class SecurityAlertStatusUpdate(BaseModel):
    status: str

class ChallengeGenerateResponse(BaseModel):
    challenge_id: str
    phrase: str
    expires_in_seconds: int
    created_at: str

class ChallengeVerifyRequest(BaseModel):
    challenge_id: str
    spoken_text: str
    audio_sample_base64: Optional[str] = None
    speaker_profile_id: Optional[str] = "enrolled_user_default"

class ChallengeVerifyResponse(BaseModel):
    verified: bool
    phrase_accuracy: float
    acoustic_match_score: float
    synthetic_probability: float
    liveness_confirmed: bool
    status_message: str

class MultimodalVerifyRequest(BaseModel):
    audio_spoof_prob: float
    face_liveness_score: float
    deepfake_visual_prob: float
    lip_sync_confidence: float
    has_video_stream: bool = True

class MultimodalVerifyResponse(BaseModel):
    composite_impersonation_score: float
    verdict: str # "Authentic", "Suspicious", "Multimodal Deepfake Detected"
    risk_level: str
    audio_contribution: float
    visual_contribution: float
    sync_contribution: float
    explanation: str

class BlockchainVerifyRequest(BaseModel):
    event_id: str
    hash_to_verify: str

class BlockchainRecord(BaseModel):
    event_id: str
    timestamp: str
    block_number: int
    tx_hash: str
    data_hash: str
    model_version: str
    verdict: str
    spoof_probability: float
    integrity_verified: bool
    zero_biometrics_attestation: str = "Strict zero-raw-biometric policy: only SHA-256 hashes anchored on-chain"
