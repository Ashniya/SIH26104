"""Reproducible dataset feature matrix preparation for ASVspoof 2019 LA."""

import argparse
from pathlib import Path
from typing import List, Optional, Tuple

import numpy as np

from ml.dataset import AudioSample, load_asvspoof_split
from ml.features import AudioLoadError, extract_features, load_audio_from_path


def build_feature_matrix(
    samples: List[AudioSample],
    target_sr: int = 16000,
) -> Tuple[np.ndarray, np.ndarray, List[str]]:
    """Extract features and labels for a list of AudioSample records."""
    features_list: List[np.ndarray] = []
    labels_list: List[int] = []
    skipped: List[str] = []

    for sample in samples:
        try:
            waveform, sr = load_audio_from_path(sample.audio_path, target_sr=target_sr)
            vec = extract_features(waveform, sr=sr)
            features_list.append(vec)
            labels_list.append(sample.label)
        except AudioLoadError as exc:
            skipped.append(f"{sample.utterance_id}: {exc}")

    if not features_list:
        raise RuntimeError("No valid audio samples could be processed.")

    X = np.vstack(features_list)
    y = np.asarray(labels_list, dtype=np.int64)
    return X, y, skipped


def prepare_split(
    split: str,
    dataset_root: Optional[str | Path] = None,
    output_dir: Optional[str | Path] = None,
    max_samples: Optional[int] = None,
) -> Tuple[np.ndarray, np.ndarray]:
    """Load an ASVspoof split, extract features, and optionally cache to .npz."""
    samples = load_asvspoof_split(
        split=split,
        dataset_root=dataset_root,
        verify_files=True,
        max_samples=max_samples,
    )
    X, y, skipped = build_feature_matrix(samples)
    if skipped:
        print(f"[{split}] Skipped {len(skipped)} invalid samples.")

    if output_dir is not None:
        out_path = Path(output_dir)
        out_path.mkdir(parents=True, exist_ok=True)
        np.savez_compressed(out_path / f"{split}_features.npz", X=X, y=y)

    return X, y


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Prepare acoustic feature matrices from ASVspoof 2019 LA."
    )
    parser.add_argument("--dataset-root", type=str, default=None)
    parser.add_argument("--output-dir", type=str, default="data/processed")
    parser.add_argument(
        "--splits", nargs="+", default=["train", "dev", "eval"], choices=["train", "dev", "eval"]
    )
    parser.add_argument("--max-samples", type=int, default=None)
    args = parser.parse_args()

    for split in args.splits:
        X, y = prepare_split(
            split=split,
            dataset_root=args.dataset_root,
            output_dir=args.output_dir,
            max_samples=args.max_samples,
        )
        print(f"Prepared {split}: X={X.shape}, y={y.shape}, bonafide={(y == 0).sum()}, spoof={(y == 1).sum()}")


if __name__ == "__main__":
    main()
