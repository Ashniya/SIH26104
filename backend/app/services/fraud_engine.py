import datetime
import re
import uuid
from typing import Dict, Any, List, Optional
from app.schemas.models import (
    ContextualRiskResponse,
    FraudRuleDefinition,
    MatchedRule,
    SecurityAlertModel,
)


class FraudEngine:
    def __init__(self):
        # Transcript keyword & social-engineering rules (Indian financial & coercion contexts)
        self.threat_patterns: List[Dict[str, Any]] = [
            {
                "rule_id": "RULE-WIRE-TRANSFER",
                "name": "Wire Transfer & Urgent Financial Exfiltration",
                "category": "Wire Transfer & Financial Exfiltration",
                "alert_category": "Financial Coercion",
                "regex": (
                    r"(?:(?:transfer|send|wire|remit|release|disburse)\s+(?:₹|rs\.?|inr)?\s*"
                    r"(?:\d[\d,.\s]*(?:lakh|lac|crore|thousand|k)?|\d+)"
                    r"|wire\s+transfer|rtgs|neft|imps|upi\s+transfer|new\s+vendor\s+account"
                    r"|unknown\s+beneficiary|urgent\s+payment|escrow\s+account)"
                ),
                "weight": 0.90,
                "urgency": "Critical",
                "sample_keywords": [
                    "wire transfer",
                    "transfer ₹2 lakh",
                    "RTGS",
                    "NEFT / IMPS / UPI",
                    "new vendor account",
                ],
                "description": "Detects urgent monetary wire transfers, RTGS/NEFT/UPI exfiltration requests, and unverified vendor payouts.",
                "action": "Immediate financial transaction freeze. Require dual-custody sign-off and out-of-band video verification.",
            },
            {
                "rule_id": "RULE-OTP-HARVEST",
                "name": "OTP & Credential Harvesting",
                "category": "OTP & Credential Harvesting",
                "alert_category": "Financial Coercion",
                "regex": (
                    r"(?:share\s+(?:the\s+)?otp|read\s+out\s+(?:the\s+)?otp|otp|one[\s-]*time\s+password"
                    r"|mpin|atm\s*pin|pin\s+number|cvv|card\s+number|net\s*banking\s+password"
                    r"|login\s+credentials|verification\s+code|2fa\s+code)"
                ),
                "weight": 0.95,
                "urgency": "Critical",
                "sample_keywords": [
                    "OTP",
                    "one time password",
                    "share the OTP",
                    "MPIN / CVV",
                    "net banking password",
                ],
                "description": "Flags attempts to elicit one-time passcodes, banking PINs, CVVs, or authentication tokens.",
                "action": "Severe alert: Never disclose OTPs or credentials over voice calls. Disconnect call immediately and rotate session tokens.",
            },
            {
                "rule_id": "RULE-CEO-IMPERSONATION",
                "name": "CEO & Executive Impersonation",
                "category": "CEO & Executive Impersonation",
                "alert_category": "Financial Coercion",
                "regex": (
                    r"(?:i\s+am\s+(?:the\s+)?ceo|on\s+behalf\s+of\s+(?:the\s+)?ceo|\bceo\b"
                    r"|chief\s+executive|managing\s+director|\bcfo\b|chairman"
                    r"|calling\s+from\s+headquarters|board\s+meeting"
                    r"|changed\s+my\s+phone\s+number|new\s+phone\s+number"
                    r"|do\s+not\s+email|do\s+not\s+call\s+me\s+back|keep\s+this\s+between\s+us)"
                ),
                "weight": 0.85,
                "urgency": "High",
                "sample_keywords": [
                    "CEO",
                    "on behalf of the CEO",
                    "Managing Director / CFO",
                    "changed my phone number",
                    "do not email",
                ],
                "description": "Identifies C-suite pretexting, secrecy pressure, and sudden caller-ID/phone-number change claims.",
                "action": "Execute dynamic challenge-phrase verification and confirm via an official corporate directory callback.",
            },
            {
                "rule_id": "RULE-DIGITAL-ARREST",
                "name": "Digital Arrest & Law Enforcement Coercion",
                "category": "Digital Arrest & Authority Coercion",
                "alert_category": "Financial Coercion",
                "regex": (
                    r"(?:digital\s+arrest|under\s+arrest|arrest\s+warrant|cyber\s*crime(?:\s+branch|\s+department)?"
                    r"|cyber\s+police|\bpolice\b|\bcbi\b|enforcement\s+directorate|\bed\s+officer\b"
                    r"|income\s+tax|reserve\s+bank|\brbi\b|customs\s+officer|narcotics"
                    r"|money\s+laundering|illegal\s+parcel|stay\s+on\s+(?:the\s+)?video\s+call|do\s+not\s+disconnect)"
                ),
                "weight": 0.92,
                "urgency": "Critical",
                "sample_keywords": [
                    "digital arrest",
                    "Cyber Crime / Police",
                    "CBI / RBI / Customs",
                    "money laundering",
                    "arrest warrant",
                ],
                "description": "Detects Indian 'Digital Arrest' extortion scripts impersonating Police, CBI, RBI, Customs, or Cyber Crime units.",
                "action": "Digital Arrest Scam Alert: Law enforcement never conducts arrests or settles fines over voice/video calls. Disconnect and report to 1930.",
            },
            {
                "rule_id": "RULE-CONFIDENTIAL-EXFIL",
                "name": "Confidential Data Exfiltration",
                "category": "Confidential Data Exfiltration",
                "alert_category": "Financial Coercion",
                "regex": (
                    r"(?:send\s+(?:me\s+)?(?:the\s+)?confidential|database\s+dump|source\s+code"
                    r"|client\s+list|financial\s+report|salary\s+sheet|api\s+key|confidential\s+contract)"
                ),
                "weight": 0.80,
                "urgency": "High",
                "sample_keywords": [
                    "confidential",
                    "source code",
                    "client list",
                    "financial report",
                    "database",
                ],
                "description": "Detects attempts to exfiltrate proprietary corporate records, source code, or sensitive client lists.",
                "action": "Data loss prevention triggered. Halt document sharing until cryptographic speaker verification succeeds.",
            },
        ]

        self._alerts: List[SecurityAlertModel] = self._build_initial_alerts()

    def _build_initial_alerts(self) -> List[SecurityAlertModel]:
        return [
            SecurityAlertModel(
                id="ALT-1050",
                severity="Critical",
                session_id="SES-94818",
                timestamp="2026-11-25T04:05:12Z",
                title="Digital Arrest & OTP Coercion Attempt",
                category="Financial Coercion",
                detection_reason=(
                    "Caller claimed Cyber Crime Branch authority invoking 'digital arrest' and demanded immediate OTP disclosure."
                ),
                recommended_action=(
                    "Digital Arrest Scam Alert: Law enforcement never conducts arrests or settles fines over voice/video calls. Disconnect and report to 1930."
                ),
                mitigation_steps=[
                    "Advise call recipient immediately that Indian police/CBI/RBI never issue 'digital arrest' warrants on calls.",
                    "Block OTP and net-banking credential entry on active session.",
                    "Anchor cryptographic transcript hash to Sepolia ledger and report caller SIP to cybercrime.gov.in (1930).",
                ],
                status="Active",
                impersonation_risk_score=0.93,
                synthetic_voice_score=0.88,
                intent_risk_score=0.95,
                triggered_rules=["RULE-DIGITAL-ARREST", "RULE-OTP-HARVEST"],
                flagged_phrases=["digital arrest", "cyber crime", "otp"],
                transcript_snippet=(
                    "This is Cyber Crime Branch. You are under digital arrest for money laundering; read out the OTP immediately."
                ),
                caller_claim="Cyber Crime Officer",
            ),
            SecurityAlertModel(
                id="ALT-1049",
                severity="Critical",
                session_id="SES-94812",
                timestamp="2026-11-24T21:42:15Z",
                title="Synthetic Voice Impersonating Corporate Executive",
                category="Financial Coercion",
                detection_reason=(
                    "Synthesized voice clone with >94% vocoder cutoff impersonating CEO and requesting ₹2 Lakh RTGS wire transfer."
                ),
                recommended_action=(
                    "Freeze sensitive bank transfer gateway and initiate out-of-band video identity verification."
                ),
                mitigation_steps=[
                    "Place immediate hold on ₹2,00,000 RTGS / wire transfer to unverified vendor account.",
                    "Trigger dynamic ephemeral challenge-phrase verification.",
                    "Initiate out-of-band callback to CEO's registered corporate directory number.",
                ],
                status="Active",
                impersonation_risk_score=0.96,
                synthetic_voice_score=0.942,
                intent_risk_score=0.92,
                triggered_rules=["RULE-WIRE-TRANSFER", "RULE-CEO-IMPERSONATION"],
                flagged_phrases=["ceo", "changed my phone number", "transfer ₹2 lakh", "rtgs"],
                transcript_snippet=(
                    "I am calling on behalf of the CEO. I changed my phone number—transfer ₹2 lakh immediately via RTGS."
                ),
                caller_claim="CEO Executive Office",
            ),
            SecurityAlertModel(
                id="ALT-1048",
                severity="High",
                session_id="SES-94799",
                timestamp="2026-11-24T18:50:10Z",
                title="Speaker Voice Mismatch Mid-Call",
                category="Speaker Swap",
                detection_reason=(
                    "Acoustic centroid deviated sharply from enrolled baseline at second 28; possible voice substitution attack."
                ),
                recommended_action=(
                    "Issue dynamic challenge phrase to active caller to authenticate human presence."
                ),
                mitigation_steps=[
                    "Issue 60-second ephemeral challenge phrase to verify live human presence.",
                    "Suspend privileged account modifications until acoustic match >= 85%.",
                ],
                status="Active",
                impersonation_risk_score=0.84,
                synthetic_voice_score=0.887,
                intent_risk_score=0.45,
                triggered_rules=["RULE-OTP-HARVEST"],
                flagged_phrases=["verification code"],
                transcript_snippet="Read back the verification code sent to your registered treasury device.",
                caller_claim="Treasury Desk Caller",
            ),
            SecurityAlertModel(
                id="ALT-1047",
                severity="High",
                session_id="SES-94784",
                timestamp="2026-11-24T16:23:00Z",
                title="Multimodal Lip-Sync Desynchronization Detected",
                category="Face Deepfake",
                detection_reason=(
                    "Audio phonemes fail to temporally match facial mouth visemes by 72ms on incoming video feed."
                ),
                recommended_action=(
                    "Flag participant session for administrative review and block elevated privileges."
                ),
                mitigation_steps=[
                    "Flag video participant session and disable wire/screen-share approvals.",
                    "Require hardware-backed MFA verification before continuing meeting.",
                ],
                status="Under Review",
                impersonation_risk_score=0.82,
                synthetic_voice_score=0.792,
                intent_risk_score=0.52,
                triggered_rules=["RULE-CONFIDENTIAL-EXFIL"],
                flagged_phrases=["financial report"],
                transcript_snippet="Please share the quarterly financial report before the board adjourns.",
                caller_claim="Board Observer",
            ),
            SecurityAlertModel(
                id="ALT-1046",
                severity="Medium",
                session_id="SES-94760",
                timestamp="2026-11-24T12:05:40Z",
                title="Failed Challenge-Phrase Verification",
                category="Challenge Failed",
                detection_reason=(
                    'Caller response deviated from ephemeral verification token "Azure Falcon 42".'
                ),
                recommended_action=(
                    "Retry verification with fresh cryptographic token or terminate session."
                ),
                mitigation_steps=[
                    "Regenerate fresh challenge phrase and monitor acoustic jitter.",
                    "Escalate to security desk if second attempt fails.",
                ],
                status="Resolved",
                impersonation_risk_score=0.61,
                synthetic_voice_score=0.58,
                intent_risk_score=0.30,
                triggered_rules=[],
                flagged_phrases=[],
                transcript_snippet="Verification challenge expired before valid response.",
                caller_claim="Unverified Inbound",
            ),
        ]

    def get_rules(self) -> List[FraudRuleDefinition]:
        return [
            FraudRuleDefinition(
                rule_id=p["rule_id"],
                name=p["name"],
                category=p["category"],
                severity=p["urgency"],
                weight=p["weight"],
                sample_keywords=p["sample_keywords"],
                description=p["description"],
                mitigation_advice=p["action"],
            )
            for p in self.threat_patterns
        ]

    def list_alerts(self) -> List[SecurityAlertModel]:
        return list(self._alerts)

    def update_alert_status(self, alert_id: str, status: str) -> Optional[SecurityAlertModel]:
        valid_statuses = {"Active", "Under Review", "Resolved", "Dismissed"}
        if status not in valid_statuses:
            raise ValueError(f"Invalid status '{status}'. Expected one of {sorted(valid_statuses)}")
        for alert in self._alerts:
            if alert.id == alert_id:
                alert.status = status
                return alert
        return None

    def _evaluate_caller_claim(self, caller_claim: str) -> float:
        claim_clean = (caller_claim or "").lower()
        if re.search(r"(cyber\s*crime|police|cbi|rbi|customs|enforcement|income\s*tax)", claim_clean):
            return 0.85
        if re.search(r"(ceo|cfo|chief\s*executive|managing\s*director|chairman|executive)", claim_clean):
            return 0.80
        if re.search(r"(bank|treasury|fraud\s*desk|security|it\s*support|admin)", claim_clean):
            return 0.60
        return 0.0

    def analyze_transcript(
        self,
        transcript: str,
        spoof_probability: float = 0.0,
        caller_claim: str = "Unknown",
        create_alert: bool = False,
        session_id: Optional[str] = None,
    ) -> ContextualRiskResponse:
        """
        Evaluates spoken transcript against keyword rules (wire transfer, OTP, CEO, digital arrest)
        and acoustic spoof probability, returning both intent risk and a separate impersonation risk score.
        """
        spoof_prob = max(0.0, min(1.0, float(spoof_probability or 0.0)))
        transcript_clean = (transcript or "").lower()

        matched_categories: List[str] = []
        flagged_phrases: List[str] = []
        matched_rules: List[MatchedRule] = []
        mitigation_steps: List[str] = []

        max_weight = 0.0
        identity_signal = 0.0
        financial_or_cred_signal = 0.0
        primary_action = "Continue regular monitoring."
        urgency = "Low"

        for pattern in self.threat_patterns:
            matches = list(re.finditer(pattern["regex"], transcript_clean))
            if matches:
                rule_phrases: List[str] = []
                for m in matches:
                    phrase = m.group(0).strip()
                    if phrase and phrase not in rule_phrases:
                        rule_phrases.append(phrase)
                    if phrase and phrase not in flagged_phrases:
                        flagged_phrases.append(phrase)

                matched_categories.append(pattern["category"])
                matched_rules.append(
                    MatchedRule(
                        rule_id=pattern["rule_id"],
                        category=pattern["category"],
                        severity=pattern["urgency"],
                        weight=pattern["weight"],
                        matched_phrases=rule_phrases,
                        mitigation_advice=pattern["action"],
                        description=pattern["description"],
                    )
                )
                if pattern["action"] not in mitigation_steps:
                    mitigation_steps.append(pattern["action"])

                if pattern["weight"] > max_weight:
                    max_weight = pattern["weight"]
                    primary_action = pattern["action"]
                    urgency = pattern["urgency"]

                if pattern["rule_id"] in ("RULE-CEO-IMPERSONATION", "RULE-DIGITAL-ARREST"):
                    identity_signal = max(identity_signal, pattern["weight"])
                if pattern["rule_id"] in ("RULE-WIRE-TRANSFER", "RULE-OTP-HARVEST", "RULE-CONFIDENTIAL-EXFIL"):
                    financial_or_cred_signal = max(financial_or_cred_signal, pattern["weight"])

        # Fallback soft-urgency detection if no primary rule fired
        if not matched_categories:
            if any(w in transcript_clean for w in ["money", "rupees", "transfer", "urgent", "secret", "quick", "immediately"]):
                max_weight = 0.45
                matched_categories.append("Suspicious Urgency")
                flagged_phrases.append("general urgency / financial prompt")
                urgency = "Medium"
                primary_action = "Prompt caller with active dynamic challenge-phrase verification."
                mitigation_steps.append(primary_action)

        caller_claim_risk = self._evaluate_caller_claim(caller_claim)
        identity_signal = max(identity_signal, caller_claim_risk * 0.85)
        if identity_signal == 0.0 and matched_categories:
            identity_signal = 0.35
        elif identity_signal == 0.0:
            identity_signal = 0.05

        # Intent risk score incorporates multi-rule compounding
        multi_rule_bonus = min(0.10, max(0, len(matched_rules) - 1) * 0.06)
        intent_risk = round(min(1.0, max_weight + multi_rule_bonus), 3)

        # Separate Impersonation Risk Score:
        # Measures authority/identity impersonation + acoustic cloning + coercion pairing.
        coercion_pair = (identity_signal >= 0.65 and financial_or_cred_signal >= 0.75)
        base_impersonation = (0.48 * spoof_prob) + (0.52 * identity_signal) + (0.15 if coercion_pair else 0.0)
        authority_floor = (0.85 * identity_signal) if (identity_signal >= 0.80 and coercion_pair) else 0.0
        impersonation_risk = round(min(1.0, max(base_impersonation, authority_floor)), 3)

        # Composite risk score (preserves expected weighting of acoustic + intent)
        composite_score = round(
            min(
                1.0,
                (0.50 * spoof_prob)
                + (0.50 * intent_risk)
                + (0.15 if (spoof_prob > 0.6 and intent_risk > 0.6) else 0.0),
            ),
            3,
        )

        overall_peak = max(composite_score, impersonation_risk)
        if overall_peak >= 0.75 or (urgency == "Critical" and len(matched_rules) >= 2):
            urgency = "Critical"
            primary_action = (
                "CRITICAL IMPERSONATION ALERT: High-confidence impersonation & sensitive action detected. "
                "Auto-isolate call, freeze transfers, and enforce out-of-band verification."
            )
        elif overall_peak >= 0.50 and urgency != "Critical":
            urgency = "High"
            primary_action = "HIGH RISK: Trigger immediate dynamic challenge phrase and notify security desk."
        elif overall_peak >= 0.30 and urgency not in ("Critical", "High"):
            urgency = "Medium"
            primary_action = "ELEVATED RISK: Request voice re-enrollment or second-factor confirmation."

        if primary_action not in mitigation_steps:
            mitigation_steps.insert(0, primary_action)

        category_str = ", ".join(matched_categories) if matched_categories else "Standard Business Discourse"
        explanation = (
            f"Evaluated synthetic voice likelihood ({round(spoof_prob * 100, 1)}%), "
            f"transcript intent risk ({round(intent_risk * 100, 1)}%), and separate impersonation risk "
            f"({round(impersonation_risk * 100, 1)}%). Detected rules: {category_str}."
        )

        generated_alert_id: Optional[str] = None
        if create_alert and overall_peak >= 0.30:
            sev = "Critical" if overall_peak >= 0.75 else "High" if overall_peak >= 0.50 else "Medium"
            alert_id = f"ALT-{str(uuid.uuid4().int)[:4]}"
            sid = session_id or f"SES-{str(uuid.uuid4().int)[:5]}"
            title = matched_rules[0].category if matched_rules else "Elevated Transcript Risk Detected"
            new_alert = SecurityAlertModel(
                id=alert_id,
                severity=sev,
                session_id=sid,
                timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),
                title=title,
                category="Financial Coercion" if matched_rules else "Synthetic Voice",
                detection_reason=explanation,
                recommended_action=primary_action,
                mitigation_steps=mitigation_steps,
                status="Active",
                impersonation_risk_score=impersonation_risk,
                synthetic_voice_score=round(spoof_prob, 3),
                intent_risk_score=intent_risk,
                triggered_rules=[r.rule_id for r in matched_rules],
                flagged_phrases=flagged_phrases,
                transcript_snippet=transcript[:220],
                caller_claim=caller_claim,
            )
            self._alerts.insert(0, new_alert)
            generated_alert_id = alert_id

        return ContextualRiskResponse(
            intent_risk_score=intent_risk,
            impersonation_risk_score=impersonation_risk,
            synthetic_voice_score=round(spoof_prob, 3),
            composite_risk_score=composite_score,
            caller_claim_risk=round(caller_claim_risk, 3),
            threat_category=category_str,
            flagged_phrases=flagged_phrases,
            matched_rules=matched_rules,
            suggested_action=primary_action,
            mitigation_steps=mitigation_steps,
            urgency_level=urgency,
            explanation=explanation,
            generated_alert_id=generated_alert_id,
        )
