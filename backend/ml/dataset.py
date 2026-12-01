"""ASVspoof 2019 Logical Access (LA) dataset loading and protocol parsing."""

from dataclasses import dataclass
import os
from pathlib import Path
from typing import Dict, List, Optional

LABEL_MAP: Dict[str, int] = {
    "bonafide": 0,
    "spoof": 1,
}

INV_LABEL_MAP: Dict[int, str] = {
    0: "genuine",
    1: "synthetic",
}

SPLIT_CONFIG: Dict[str, Dict[str, str]] = {
    "train": {
        "protocol": "ASVspoof2019_LA_cm_protocols/ASVspoof2019.LA.cm.train.trn.txt",
        "audio_dir": "ASVspoof2019_LA_train/flac",
    },
    "dev": {
        "protocol": "ASVspoof2019_LA_cm_protocols/ASVspoof2019.LA.cm.dev.trl.txt",
        "audio_dir": "ASVspoof2019_LA_dev/flac",
    },
    "eval": {
        "protocol": "ASVspoof2019_LA_cm_protocols/ASVspoof2019.LA.cm.eval.trl.txt",
        "audio_dir": "ASVspoof2019_LA_eval/flac",
    },
}


@dataclass(frozen=True)
class AudioSample:
    """Represents a single labeled audio entry from an ASVspoof protocol."""

    speaker_id: str
    utterance_id: str
    system_id: str
    key: str
    label: int
    audio_path: Path
    split: str


def resolve_dataset_root(dataset_root: Optional[str | Path] = None) -> Path:
    """Resolve the ASVspoof 2019 LA dataset root from argument or environment."""
    raw = dataset_root or os.environ.get("ASVSPOOF_LA_ROOT")
    if not raw:
        raise ValueError(
            "Dataset root not provided. Pass dataset_root or set ASVSPOOF_LA_ROOT."
        )
    root = Path(raw).expanduser().resolve()
    if not root.exists():
        raise FileNotFoundError(f"Dataset root does not exist: {root}")
    return root


def map_label(key: str) -> int:
    """Map ASVspoof protocol key ('bonafide' / 'spoof') to integer label (0 / 1)."""
    normalized = key.strip().lower()
    if normalized not in LABEL_MAP:
        raise ValueError(f"Unknown ASVspoof label key: {key!r}")
    return LABEL_MAP[normalized]


def _resolve_audio_file(audio_dir: Path, utterance_id: str) -> Path:
    """Resolve an utterance ID to an existing .flac or .wav file."""
    for ext in (".flac", ".wav"):
        candidate = audio_dir / f"{utterance_id}{ext}"
        if candidate.is_file():
            return candidate
    return audio_dir / f"{utterance_id}.flac"


def parse_protocol_file(
    protocol_path: str | Path,
    audio_dir: str | Path,
    split: str,
    verify_files: bool = True,
) -> List[AudioSample]:
    """Parse an ASVspoof 2019 LA protocol file into AudioSample records."""
    p_path = Path(protocol_path)
    a_dir = Path(audio_dir)

    if not p_path.is_file():
        raise FileNotFoundError(f"Protocol file not found: {p_path}")

    samples: List[AudioSample] = []
    with p_path.open("r", encoding="utf-8") as fh:
        for line_num, raw_line in enumerate(fh, start=1):
            line = raw_line.strip()
            if not line:
                continue
            parts = line.split()
            if len(parts) < 5:
                raise ValueError(
                    f"Malformed protocol line {line_num} in {p_path}: {raw_line!r}"
                )
            speaker_id, utterance_id, _, system_id, key = parts[:5]
            label = map_label(key)
            audio_path = _resolve_audio_file(a_dir, utterance_id)
            if verify_files and not audio_path.is_file():
                raise FileNotFoundError(f"Audio file not found: {audio_path}")

            samples.append(
                AudioSample(
                    speaker_id=speaker_id,
                    utterance_id=utterance_id,
                    system_id=system_id,
                    key=key.strip().lower(),
                    label=label,
                    audio_path=audio_path,
                    split=split,
                )
            )
    return samples


def load_asvspoof_split(
    split: str,
    dataset_root: Optional[str | Path] = None,
    verify_files: bool = True,
    max_samples: Optional[int] = None,
) -> List[AudioSample]:
    """Load a specific ASVspoof 2019 LA split ('train', 'dev', or 'eval')."""
    if split not in SPLIT_CONFIG:
        raise ValueError(
            f"Invalid split {split!r}. Expected one of {list(SPLIT_CONFIG.keys())}."
        )
    root = resolve_dataset_root(dataset_root)
    cfg = SPLIT_CONFIG[split]
    samples = parse_protocol_file(
        protocol_path=root / cfg["protocol"],
        audio_dir=root / cfg["audio_dir"],
        split=split,
        verify_files=verify_files,
    )
    if max_samples is not None:
        return samples[:max_samples]
    return samples
