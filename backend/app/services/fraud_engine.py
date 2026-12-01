import re
from typing import Dict, Any, List
from app.schemas.models import ContextualRiskResponse

class FraudEngine:
    def __init__(self):
        # Indian fraud & urgent context patterns
        self.threat_patterns = [
            {
                "category": "High-Value Financial Transfer",
                "regex": r"(transfer|send|wire|rtgs|neft|imps|upi)\s+(₹|rs\.?|inr)?\s*(\d+[\d,]*\s*(lakh|crore|thousand|k)?|\d+)",
                "weight": 0.90,
                "urgency": "Critical",
                "action": "Immediate financial transaction freeze. Require in-person or out-of-band video biometric sign-off."
            },
            {
                "category": "Credential & OTP Harvesting",
                "regex": r"(otp|one\s*time\s*password|pin|cvv|card\s*number|net\s*banking\s*password|login\s*credentials)",
                "weight": 0.95,
                "urgency": "Critical",
                "action": "Severe alert: Never disclose OTPs or credentials. Disconnect call immediately."
            },
            {
                "category": "Executive & Authority Impersonation",
                "regex": r"(i\s*am\s*the\s*ceo|managing\s*director|director|police|cbi|income\s*tax|reserve\s*bank|rbi|customs\s*officer|calling\s*from\s*headquarters)",
                "weight": 0.85,
                "urgency": "High",
                "action": "Execute challenge-phrase verification. Verify caller employee ID against corporate registry."
            },
            {
                "category": "Urgent Pretext & Phone Change",
                "regex": r"(changed\s*my\s*phone\s*number|new\s*number|urgent\s*meeting|in\s*a\s*rush|do\s*not\s*call\s*me\s*back|confidential\s*matter|keep\s*this\s*between\s*us)",
                "weight": 0.75,
                "urgency": "High",
                "action": "Flagged as high-risk social engineering pretext. Require secondary supervisor callback."
            },
            {
                "category": "Confidential Exfiltration",
                "regex": r"(send\s*(me)?\s*(the)?\s*confidential|database|source\s*code|client\s*list|financial\s*report|contract)",
                "weight": 0.80,
                "urgency": "High",
                "action": "Data loss prevention triggered. Halt document sharing until cryptographic verification."
            }
        ]

    def analyze_transcript(self, transcript: str, spoof_probability: float = 0.0, caller_claim: str = "Unknown") -> ContextualRiskResponse:
        """
        Analyzes the spoken content or transcript alongside synthetic voice probability
        to determine composite fraud likelihood and security action.
        """
        transcript_clean = transcript.lower()
        matched_categories = []
        flagged_phrases = []
        max_weight = 0.0
        primary_action = "Continue regular monitoring."
        urgency = "Low"

        for pattern in self.threat_patterns:
            matches = list(re.finditer(pattern["regex"], transcript_clean))
            if matches:
                matched_categories.append(pattern["category"])
                for m in matches:
                    flagged_phrases.append(m.group(0))
                if pattern["weight"] > max_weight:
                    max_weight = pattern["weight"]
                    primary_action = pattern["action"]
                    urgency = pattern["urgency"]

        # If no specific regex matched but words like "money" or "urgent" exist
        if not matched_categories:
            if any(w in transcript_clean for w in ["money", "rupees", "transfer", "urgent", "secret", "quick"]):
                max_weight = 0.45
                matched_categories.append("Suspicious Urgency")
                flagged_phrases.append("general urgency / financial prompt")
                urgency = "Medium"
                primary_action = "Prompt caller with active challenge phrase verification."

        intent_risk = max_weight
        
        # Composite calculation
        # If voice is synthetic and intent is high -> maximum alert
        composite_score = round(min(1.0, (0.50 * spoof_probability) + (0.50 * intent_risk) + (0.15 if (spoof_probability > 0.6 and intent_risk > 0.6) else 0.0)), 3)

        if composite_score >= 0.75:
            urgency = "Critical"
            primary_action = "CRITICAL IMPERSONATION ALERT: Synthetic voice requesting sensitive action. Auto-isolate call and freeze transfers."
        elif composite_score >= 0.50:
            urgency = "High"
            primary_action = "HIGH RISK: Trigger immediate dynamic challenge phrase and notify security desk."
        elif composite_score >= 0.30:
            urgency = "Medium"
            primary_action = "ELEVATED RISK: Request voice re-enrollment or second-factor confirmation."

        category_str = ", ".join(matched_categories) if matched_categories else "Standard Business Discourse"
        explanation = (
            f"Contextual engine evaluated voice clone likelihood ({round(spoof_probability*100, 1)}%) "
            f"with intent analysis ({round(intent_risk*100, 1)}%). Detected patterns: {category_str}."
        )

        return ContextualRiskResponse(
            intent_risk_score=round(intent_risk, 3),
            composite_risk_score=composite_score,
            threat_category=category_str,
            flagged_phrases=flagged_phrases,
            suggested_action=primary_action,
            urgency_level=urgency,
            explanation=explanation
        )
