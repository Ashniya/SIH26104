"""Deterministic acoustic feature extraction for audio deepfake detection."""

import io
from pathlib import Path
from typing import Dict, List, Tuple

import librosa
import numpy as np
import soundfile as sf

TARGET_SAMPLE_RATE = 16000
MIN_AUDIO_SAMPLES = 512
N_MFCC = 20
N_CHROMA = 12


class AudioLoadError(ValueError):
    """Raised when audio data cannot be decoded or is invalid."""


def _build_feature_names() -> List[str]:
    names: List[str] = []
    for i in range(N_MFCC):
        names.append(f"mfcc_{i}_mean")
    for i in range(N_MFCC):
        names.append(f"mfcc_{i}_std")
    for i in range(N_MFCC):
        names.append(f"delta_mfcc_{i}_mean")
    for i in range(N_MFCC):
        names.append(f"delta_mfcc_{i}_std")
    names.extend(
        [
            "mel_db_mean",
            "mel_db_std",
            "mel_db_max",
            "mel_db_min",
            "spectral_centroid_mean",
            "spectral_centroid_std",
            "spectral_rolloff_mean",
            "spectral_rolloff_std",
            "spectral_bandwidth_mean",
            "spectral_bandwidth_std",
            "spectral_flatness_mean",
            "spectral_flatness_std",
            "zcr_mean",
            "zcr_std",
        ]
    )
    for i in range(N_CHROMA):
        names.append(f"chroma_{i}_mean")
    return names


FEATURE_NAMES: List[str] = _build_feature_names()


def _normalize_waveform(
    waveform: np.ndarray,
    orig_sr: int,
    target_sr: int = TARGET_SAMPLE_RATE,
) -> Tuple[np.ndarray, int]:
    """Convert to mono float32, validate, and resample to target_sr."""
    if waveform.size == 0:
        raise AudioLoadError("Audio signal is empty.")

    if waveform.ndim > 1:
        waveform = np.mean(waveform, axis=1)

    waveform = np.asarray(waveform, dtype=np.float32)
    if not np.all(np.isfinite(waveform)):
        raise AudioLoadError("Audio signal contains NaN or Inf values.")

    if orig_sr != target_sr:
        waveform = librosa.resample(waveform, orig_sr=orig_sr, target_sr=target_sr)

    if waveform.size < MIN_AUDIO_SAMPLES:
        raise AudioLoadError(
            f"Audio too short ({waveform.size} samples); minimum is {MIN_AUDIO_SAMPLES}."
        )

    return waveform, target_sr


def load_audio_from_path(
    audio_path: str | Path,
    target_sr: int = TARGET_SAMPLE_RATE,
) -> Tuple[np.ndarray, int]:
    """Load an audio file from disk as mono float32 at target_sr."""
    path = Path(audio_path)
    if not path.is_file():
        raise AudioLoadError(f"Audio file not found: {path}")
    try:
        data, sr = sf.read(str(path), always_2d=False)
    except Exception as exc:
        raise AudioLoadError(f"Failed to decode audio file {path}: {exc}") from exc
    return _normalize_waveform(data, sr, target_sr=target_sr)


def load_audio_from_bytes(
    file_data: bytes,
    target_sr: int = TARGET_SAMPLE_RATE,
) -> Tuple[np.ndarray, int]:
    """Load audio from raw bytes as mono float32 at target_sr."""
    if not file_data:
        raise AudioLoadError("Empty audio buffer.")
    try:
        data, sr = sf.read(io.BytesIO(file_data), always_2d=False)
    except Exception as exc:
        raise AudioLoadError(f"Failed to decode audio bytes: {exc}") from exc
    return _normalize_waveform(data, sr, target_sr=target_sr)


def extract_features(
    waveform: np.ndarray,
    sr: int = TARGET_SAMPLE_RATE,
) -> np.ndarray:
    """Extract a deterministic 1D acoustic feature vector from a mono waveform."""
    if waveform.ndim != 1 or waveform.size < MIN_AUDIO_SAMPLES:
        raise AudioLoadError(
            f"Expected 1D waveform with at least {MIN_AUDIO_SAMPLES} samples."
        )

    n_fft = min(512, waveform.size)
    hop_length = max(128, n_fft // 4)

    mfcc = librosa.feature.mfcc(
        y=waveform, sr=sr, n_mfcc=N_MFCC, n_fft=n_fft, hop_length=hop_length
    )
    delta_mfcc = librosa.feature.delta(mfcc, width=min(9, mfcc.shape[1] if mfcc.shape[1] % 2 == 1 else max(3, mfcc.shape[1] - 1)))

    mel_spec = librosa.feature.melspectrogram(
        y=waveform, sr=sr, n_fft=n_fft, hop_length=hop_length
    )
    mel_db = librosa.power_to_db(mel_spec + 1e-10, ref=np.max)

    centroid = librosa.feature.spectral_centroid(
        y=waveform, sr=sr, n_fft=n_fft, hop_length=hop_length
    )
    rolloff = librosa.feature.spectral_rolloff(
        y=waveform, sr=sr, n_fft=n_fft, hop_length=hop_length
    )
    bandwidth = librosa.feature.spectral_bandwidth(
        y=waveform, sr=sr, n_fft=n_fft, hop_length=hop_length
    )
    flatness = librosa.feature.spectral_flatness(
        y=waveform, n_fft=n_fft, hop_length=hop_length
    )
    zcr = librosa.feature.zero_crossing_rate(
        y=waveform, frame_length=n_fft, hop_length=hop_length
    )
    chroma = librosa.feature.chroma_stft(
        y=waveform, sr=sr, n_fft=n_fft, hop_length=hop_length, n_chroma=N_CHROMA
    )

    vector = np.concatenate(
        [
            np.mean(mfcc, axis=1),
            np.std(mfcc, axis=1),
            np.mean(delta_mfcc, axis=1),
            np.std(delta_mfcc, axis=1),
            np.array(
                [
                    float(np.mean(mel_db)),
                    float(np.std(mel_db)),
                    float(np.max(mel_db)),
                    float(np.min(mel_db)),
                    float(np.mean(centroid)),
                    float(np.std(centroid)),
                    float(np.mean(rolloff)),
                    float(np.std(rolloff)),
                    float(np.mean(bandwidth)),
                    float(np.std(bandwidth)),
                    float(np.mean(flatness)),
                    float(np.std(flatness)),
                    float(np.mean(zcr)),
                    float(np.std(zcr)),
                ],
                dtype=np.float64,
            ),
            np.mean(chroma, axis=1),
        ]
    ).astype(np.float64)

    return np.nan_to_num(vector, nan=0.0, posinf=0.0, neginf=0.0)


def extract_acoustic_summary(
    waveform: np.ndarray,
    sr: int = TARGET_SAMPLE_RATE,
) -> Dict[str, float]:
    """Compute interpretable acoustic summary metrics for explanations."""
    n_fft = min(512, waveform.size)
    hop_length = max(128, n_fft // 4)

    stft_mag = np.abs(librosa.stft(waveform, n_fft=n_fft, hop_length=hop_length))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=n_fft)
    total_energy = float(np.sum(stft_mag)) + 1e-10
    high_freq_mask = freqs >= (sr * 0.25)
    high_freq_ratio = float(np.sum(stft_mag[high_freq_mask, :])) / total_energy

    flatness = librosa.feature.spectral_flatness(
        y=waveform, n_fft=n_fft, hop_length=hop_length
    )
    zcr = librosa.feature.zero_crossing_rate(
        y=waveform, frame_length=n_fft, hop_length=hop_length
    )
    centroid = librosa.feature.spectral_centroid(
        y=waveform, sr=sr, n_fft=n_fft, hop_length=hop_length
    )
    rms = float(np.sqrt(np.mean(waveform**2)))

    return {
        "high_freq_energy_ratio": round(high_freq_ratio, 4),
        "spectral_flatness_mean": round(float(np.mean(flatness)), 4),
        "zcr_mean": round(float(np.mean(zcr)), 4),
        "spectral_centroid_hz": round(float(np.mean(centroid)), 2),
        "rms_energy": round(rms, 4),
    }
