from typing import Dict, Any, List

class IntelligenceGraphService:
    def __init__(self):
        pass

    def get_fraud_graph_data(self) -> Dict[str, Any]:
        """
        Returns graph nodes and relational links for the Voice Fraud Intelligence Graph.
        """
        nodes = [
            # Incident Hubs
            {"id": "camp-1", "label": "Campaign: 'Apex CEO Wire Scam'", "type": "campaign", "risk": "critical", "size": 32},
            {"id": "camp-2", "label": "Campaign: 'Urgent UPI Refund Pretext'", "type": "campaign", "risk": "high", "size": 28},
            
            # Synthetic Signatures (Voice Clones)
            {"id": "sig-eleven-4", "label": "Voiceprint: Cloned CEO (HiFiGAN v2)", "type": "synthetic_signature", "risk": "critical", "size": 24},
            {"id": "sig-tortoise-1", "label": "Voiceprint: Cloned CFO (DiffTTS-8)", "type": "synthetic_signature", "risk": "high", "size": 22},
            {"id": "sig-rvc-9", "label": "Voiceprint: Cloned IT Support (RVC-v2)", "type": "synthetic_signature", "risk": "medium", "size": 20},
            
            # Suspicious Caller Ingress (VoIP / Spoofed numbers)
            {"id": "tel-1", "label": "VoIP SIP: +91 98201 XXXXX", "type": "caller", "risk": "high", "size": 18},
            {"id": "tel-2", "label": "VoIP Gateway: 185.220.101.42", "type": "caller", "risk": "critical", "size": 20},
            {"id": "tel-3", "label": "Spoofed CallerID: +91 94440 XXXXX", "type": "caller", "risk": "high", "size": 18},
            
            # Targets (Protected Entities)
            {"id": "target-1", "label": "Corporate Treasury Desk (₹2.4 Cr Attempt)", "type": "target", "risk": "critical", "size": 26},
            {"id": "target-2", "label": "HR Payroll Executive (OTP Attack)", "type": "target", "risk": "medium", "size": 20},
            {"id": "target-3", "label": "Regional Branch Ops (NEFT Pretext)", "type": "target", "risk": "high", "size": 22},

            # Blockchain Audit Anchors
            {"id": "chain-blk-6842", "label": "On-Chain Audit Leaf #6842194", "type": "blockchain", "risk": "low", "size": 20},
            {"id": "chain-blk-6843", "label": "On-Chain Audit Leaf #6842195", "type": "blockchain", "risk": "low", "size": 20}
        ]

        links = [
            {"source": "tel-2", "target": "sig-eleven-4", "relation": "originates_synthetic_stream"},
            {"source": "sig-eleven-4", "target": "camp-1", "relation": "associated_with"},
            {"source": "camp-1", "target": "target-1", "relation": "targeted_victim"},
            {"source": "camp-1", "target": "chain-blk-6842", "relation": "sealed_on_chain"},

            {"source": "tel-1", "target": "sig-tortoise-1", "relation": "originates_synthetic_stream"},
            {"source": "sig-tortoise-1", "target": "camp-1", "relation": "associated_with"},

            {"source": "tel-3", "target": "sig-rvc-9", "relation": "originates_synthetic_stream"},
            {"source": "sig-rvc-9", "target": "camp-2", "relation": "associated_with"},
            {"source": "camp-2", "target": "target-2", "relation": "targeted_victim"},
            {"source": "camp-2", "target": "target-3", "relation": "targeted_victim"},
            {"source": "camp-2", "target": "chain-blk-6843", "relation": "sealed_on_chain"},
        ]

        stats = {
            "total_attack_clusters": 2,
            "monitored_synthetic_signatures": 3,
            "blocked_financial_exfiltration_inr": "₹2,84,50,000",
            "zero_day_vocoder_variants": ["HiFi-GAN v2", "Diffusion-TTS", "RVC-v2 LowBitrate"]
        }

        return {"nodes": nodes, "links": links, "stats": stats}
