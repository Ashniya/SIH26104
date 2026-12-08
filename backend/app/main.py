import os
import uuid
import time
import datetime
from fastapi import FastAPI, UploadFile, File, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional

from app.schemas.models import (
    DetectionResponse,
    ContextualRiskRequest,
    ContextualRiskResponse,
    ChallengeGenerateResponse,
    ChallengeVerifyRequest,
    ChallengeVerifyResponse,
    MultimodalVerifyRequest,
    MultimodalVerifyResponse,
    BlockchainVerifyRequest,
    BlockchainRecord,
    FraudRuleDefinition,
    SecurityAlertModel,
    SecurityAlertStatusUpdate
)
from app.services.audio_engine import AudioEngine
from app.services.fraud_engine import FraudEngine
from app.services.speaker_engine import SpeakerEngine
from app.services.blockchain_service import BlockchainService
from app.services.multimodal_engine import MultimodalEngine
from app.services.intelligence_graph import IntelligenceGraphService
from app.services.multilingual_benchmark import MultilingualBenchmarkService

app = FastAPI(
    title="VaniTrust AI API",
    description="Real-Time Voice Impersonation Defense, Multimodal Deepfake Fusion & Blockchain Audit Infrastructure",
    version="2.4.0"
)

# Enable CORS for web frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate singletons
audio_engine = AudioEngine()
fraud_engine = FraudEngine()
speaker_engine = SpeakerEngine()
blockchain_service = BlockchainService()
multimodal_engine = MultimodalEngine()
graph_service = IntelligenceGraphService()
benchmark_service = MultilingualBenchmarkService()

@app.get("/")
def root():
    return {
        "platform": "VaniTrust AI",
        "tagline": "Real-Time Voice Impersonation Defense & Multimodal Trust Platform",
        "version": "2.4.0",
        "status": "operational",
        "supported_codecs": ["PCM 16k", "AMR-WB 12.65k", "G.711 μ-law", "Opus 16k"],
        "blockchain_contract": blockchain_service.contract_address,
        "zero_biometrics_guarantee": True
    }

@app.post("/api/detect", response_model=DetectionResponse)
async def detect_audio(file: UploadFile = File(...)):
    """
    Analyzes an uploaded audio file (WAV, MP3, etc.) for synthetic voice cloning artifacts.
    Logs the cryptographic integrity receipt on the blockchain.
    """
    event_id = f"EVT-{str(uuid.uuid4())[:8].upper()}"
    timestamp = datetime.datetime.now(datetime.timezone.utc).isoformat()
    
    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Empty audio file provided.")

    result = audio_engine.analyze_audio_bytes(content, filename=file.filename or "uploaded.wav")
    
    # Anchor receipt on blockchain
    chain_record = blockchain_service.record_detection(
        event_id=event_id,
        timestamp=timestamp,
        classification=result["classification"],
        spoof_probability=result["spoof_probability"],
        model_version=result["model_version"]
    )

    return DetectionResponse(
        event_id=event_id,
        timestamp=timestamp,
        classification=result["classification"],
        spoof_probability=result["spoof_probability"],
        confidence=result["confidence"],
        risk_level=result["risk_level"],
        latency_ms=result["latency_ms"],
        model_version=result["model_version"],
        explanations=result["explanations"],
        blockchain_hash=chain_record.data_hash,
        speaker_consistency_score=0.97,
        detected_language="en-IN"
    )

@app.websocket("/ws/stream")
async def websocket_stream(websocket: WebSocket):
    """
    Real-time streaming audio inference for live microphone and VoIP telephony.
    Yields instantaneous spoof probability, spectral anomalies, and speaker consistency.
    """
    await websocket.accept()
    chunk_counter = 0
    try:
        while True:
            # Receive audio chunk (bytes or text base64)
            message = await websocket.receive()
            if "bytes" in message and message["bytes"]:
                data = message["bytes"]
            elif "text" in message and message["text"]:
                data = message["text"].encode('utf-8')
            else:
                continue

            chunk_counter += 1
            analysis = audio_engine.process_streaming_chunk(data, chunk_counter)
            
            # Send live analysis frame back
            await websocket.send_json(analysis)
    except WebSocketDisconnect:
        pass
    except Exception as e:
        await websocket.close()

@app.post("/api/contextual-risk", response_model=ContextualRiskResponse)
def analyze_context(req: ContextualRiskRequest):
    """
    Evaluates spoken conversation transcripts for sensitive financial or executive
    impersonation actions, combining context intent with synthetic voice probability
    and computing a separate impersonation risk score.
    """
    return fraud_engine.analyze_transcript(
        transcript=req.transcript,
        spoof_probability=req.spoof_probability or 0.0,
        caller_claim=req.caller_claim or "Unknown",
        create_alert=bool(req.create_alert),
        session_id=req.session_id
    )

@app.get("/api/fraud-rules", response_model=List[FraudRuleDefinition])
def get_fraud_rules():
    """
    Returns active transcript keyword rules (wire transfer, OTP, CEO, digital arrest, etc.)
    and their associated mitigation guidance.
    """
    return fraud_engine.get_rules()

@app.get("/api/alerts", response_model=List[SecurityAlertModel])
def get_security_alerts():
    """
    Returns security incident alerts with separate impersonation risk scores and mitigation steps.
    """
    return fraud_engine.list_alerts()

@app.patch("/api/alerts/{alert_id}", response_model=SecurityAlertModel)
def update_security_alert_status(alert_id: str, req: SecurityAlertStatusUpdate):
    """
    Updates the operational triage status of a security incident alert.
    """
    try:
        updated = fraud_engine.update_alert_status(alert_id, req.status)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    if not updated:
        raise HTTPException(status_code=404, detail=f"Alert {alert_id} not found.")
    return updated

@app.post("/api/challenge/generate", response_model=ChallengeGenerateResponse)
def generate_challenge():
    """
    Generates a dynamic, expiring challenge phrase for active speaker verification.
    """
    return speaker_engine.generate_challenge()

@app.post("/api/challenge/verify", response_model=ChallengeVerifyResponse)
def verify_challenge(req: ChallengeVerifyRequest):
    """
    Verifies spoken challenge phrase against active challenge and enrolled voice acoustic hash.
    """
    return speaker_engine.verify_challenge(
        challenge_id=req.challenge_id,
        spoken_text=req.spoken_text,
        profile_id=req.speaker_profile_id or "enrolled_user_default"
    )

@app.post("/api/multimodal/verify", response_model=MultimodalVerifyResponse)
def verify_multimodal(req: MultimodalVerifyRequest):
    """
    Fuses audio voice-clone probability with video face liveness and lip-sync alignment.
    """
    return multimodal_engine.fuse_signals(req)

@app.get("/api/fraud-intelligence")
def get_fraud_intelligence():
    """
    Returns relational nodes and edges for the Voice Fraud Intelligence Graph.
    """
    return graph_service.get_fraud_graph_data()

@app.get("/api/blockchain/audit-log", response_model=List[BlockchainRecord])
def get_blockchain_audit_log():
    """
    Retrieves the tamper-proof blockchain audit trail of detection events.
    """
    return blockchain_service.get_audit_trail(limit=25)

@app.post("/api/blockchain/verify-hash")
def verify_blockchain_hash(req: BlockchainVerifyRequest):
    """
    Verifies cryptographic integrity of an event against the blockchain ledger.
    """
    return blockchain_service.verify_integrity(req.event_id, req.hash_to_verify)

@app.get("/api/multilingual-benchmark")
def get_multilingual_benchmark():
    """
    Returns empirical Indian language & telephony codec resilience benchmark matrix.
    """
    return benchmark_service.get_benchmark_matrix()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
