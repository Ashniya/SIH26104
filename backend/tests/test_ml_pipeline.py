"""Unit tests for ASVspoof dataset parsing and acoustic feature extraction."""

import io
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf

from ml.dataset import AudioSample, map_label, parse_protocol_file
from ml.features import (
    FEATURE_NAMES,
    TARGET_SAMPLE_RATE,
    AudioLoadError,
    extract_acoustic_summary,
    extract_features,
    load_audio_from_bytes,
    load_audio_from_path,
)
from ml.prepare_data import build_feature_matrix


def _make_sine_wav_bytes(freq_hz: float = 440.0, sr: int = 22050, duration_s: float = 0.25, stereo: bool = False) -> bytes:
    t = np.linspace(0, duration_s, int(sr * duration_s), endpoint=False)
    mono = (0.5 * np.sin(2 * np.pi * freq_hz * t)).astype(np.float32)
    data = np.column_stack([mono, mono * 0.8]) if stereo else mono
    buf = io.BytesIO()
    sf.write(buf, data, sr, format="WAV")
    return buf.getvalue()


def test_map_label():
    assert map_label("bonafide") == 0
    assert map_label("spoof") == 1
    assert map_label("BONAFIDE") == 0
    with pytest.raises(ValueError):
        map_label("unknown_label")


def test_parse_protocol_file(tmp_path: Path):
    audio_dir = tmp_path / "flac"
    audio_dir.mkdir()
    (audio_dir / "LA_T_0001.flac").write_bytes(b"")
    (audio_dir / "LA_T_0002.wav").write_bytes(b"")

    proto = tmp_path / "protocol.txt"
    proto.write_text(
        "LA_0079 LA_T_0001 - - bonafide\n"
        "LA_0079 LA_T_0002 - A01 spoof\n",
        encoding="utf-8",
    )

    samples = parse_protocol_file(proto, audio_dir, split="train", verify_files=True)
    assert len(samples) == 2
    assert samples[0].label == 0
    assert samples[0].key == "bonafide"
    assert samples[0].audio_path.name == "LA_T_0001.flac"
    assert samples[1].label == 1
    assert samples[1].system_id == "A01"
    assert samples[1].audio_path.name == "LA_T_0002.wav"


def test_load_audio_resampling_and_mono(tmp_path: Path):
    wav_bytes = _make_sine_wav_bytes(freq_hz=440.0, sr=22050, duration_s=0.3, stereo=True)
    wav_path = tmp_path / "stereo_22k.wav"
    wav_path.write_bytes(wav_bytes)

    wave_disk, sr_disk = load_audio_from_path(wav_path)
    wave_mem, sr_mem = load_audio_from_bytes(wav_bytes)

    assert sr_disk == TARGET_SAMPLE_RATE
    assert sr_mem == TARGET_SAMPLE_RATE
    assert wave_disk.ndim == 1
    assert wave_mem.ndim == 1
    assert np.allclose(wave_disk, wave_mem, atol=1e-4)


def test_invalid_audio_raises():
    with pytest.raises(AudioLoadError):
        load_audio_from_bytes(b"")
    with pytest.raises(AudioLoadError):
        load_audio_from_bytes(b"not a valid audio file")


def test_extract_features_deterministic():
    wav_bytes = _make_sine_wav_bytes(freq_hz=300.0, sr=16000, duration_s=0.5)
    waveform, sr = load_audio_from_bytes(wav_bytes)

    vec1 = extract_features(waveform, sr=sr)
    vec2 = extract_features(waveform, sr=sr)

    assert vec1.shape == (len(FEATURE_NAMES),)
    assert np.all(np.isfinite(vec1))
    assert np.array_equal(vec1, vec2)

    summary = extract_acoustic_summary(waveform, sr=sr)
    assert "high_freq_energy_ratio" in summary
    assert "spectral_flatness_mean" in summary
    assert "rms_energy" in summary


def test_build_feature_matrix(tmp_path: Path):
    f1 = tmp_path / "bonafide.wav"
    f2 = tmp_path / "spoof.wav"
    f1.write_bytes(_make_sine_wav_bytes(freq_hz=220.0, sr=16000, duration_s=0.3))
    f2.write_bytes(_make_sine_wav_bytes(freq_hz=880.0, sr=16000, duration_s=0.3))

    samples = [
        AudioSample("S1", "u1", "-", "bonafide", 0, f1, "train"),
        AudioSample("S2", "u2", "A01", "spoof", 1, f2, "train"),
    ]
    X, y, skipped = build_feature_matrix(samples)
    assert X.shape == (2, len(FEATURE_NAMES))
    assert list(y) == [0, 1]
    assert skipped == []
