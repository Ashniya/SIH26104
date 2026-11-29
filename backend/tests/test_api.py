import pytest
from app.services.audio_engine import AudioEngine
from app.services.fraud_engine import FraudEngine
from app.services.speaker_engine import SpeakerEngine
from app.services.blockchain_service import BlockchainService
from app.services.multimodal_engine import MultimodalEngine
from app.services.intelligence_graph import IntelligenceGraphService
from app.services.multilingual_benchmark import MultilingualBenchmarkService
from app.schemas.models import MultimodalVerifyRequest

def test_audio_engine():
    engine = AudioEngine()
    mock_audio = b"RIFF" + b"\x00" * 36 + b"data" + b"\x00" * 1024
    res = engine.analyze_audio_bytes(mock_audio, filename="synthetic_clone_test.wav")
    assert res["classification"] in ["synthetic", "genuine"]
    assert 0.0 <= res["spoof_probability"] <= 1.0
    assert res["latency_ms"] < 300
    assert len(res["explanations"].detailed_reasons) > 0

def test_streaming_chunk():
    engine = AudioEngine()
    chunk = b"\x01\x02" * 256
    res = engine.process_streaming_chunk(chunk, chunk_idx=1)
    assert "spoof_probability" in res
    assert "latency_ms" in res
    assert res["latency_ms"] < 200

def test_fraud_engine_critical_transfer():
    engine = FraudEngine()
    res = engine.analyze_transcript(
        "Transfer ₹2 lakh immediately via RTGS to the new vendor account. I am the CEO.",
        spoof_probability=0.92,
        caller_claim="CEO"
    )
    assert res.composite_risk_score > 0.70
    assert res.urgency_level == "Critical"
    assert "transfer ₹2 lakh" in [p.lower() for p in res.flagged_phrases]

def test_speaker_engine_challenge():
    engine = SpeakerEngine()
    gen = engine.generate_challenge()
    assert len(gen.phrase.split()) == 3
    assert gen.expires_in_seconds == 60

    # Verification
    verify = engine.verify_challenge(gen.challenge_id, gen.phrase)
    assert verify.verified is True
    assert verify.phrase_accuracy == 1.0
    assert verify.liveness_confirmed is True

def test_multimodal_engine():
    engine = MultimodalEngine()
    req = MultimodalVerifyRequest(
        audio_spoof_prob=0.92,
        face_liveness_score=0.35,
        deepfake_visual_prob=0.88,
        lip_sync_confidence=0.28
    )
    res = engine.fuse_signals(req)
    assert res.composite_impersonation_score > 0.70
    assert res.verdict == "Multimodal Deepfake Detected"
    assert res.risk_level == "Critical"

def test_blockchain_service():
    service = BlockchainService()
    record = service.record_detection(
        event_id="EVT-TEST-1",
        timestamp="2026-11-24T20:00:00Z",
        classification="synthetic",
        spoof_probability=0.95,
        model_version="AASIST-ResNet-v2.4"
    )
    assert record.block_number > 0
    assert record.data_hash is not None

    # Check integrity verification
    check = service.verify_integrity("EVT-TEST-1", record.data_hash)
    assert check["verified"] is True
    assert check["tamper_status"] == "AUTHENTIC / UNALTERED"

def test_intelligence_graph():
    service = IntelligenceGraphService()
    data = service.get_fraud_graph_data()
    assert len(data["nodes"]) >= 5
    assert len(data["links"]) >= 5
    assert "blocked_financial_exfiltration_inr" in data["stats"]

def test_multilingual_benchmark():
    service = MultilingualBenchmarkService()
    data = service.get_benchmark_matrix()
    assert len(data["languages"]) == 6
    assert data["overall"]["mean_eer_percent"] < 2.0
