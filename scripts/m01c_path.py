"""M01-C, preregistered GSS path-factor test for EUR/USD.

Development only:
    python scripts/m01c_path.py --collect .cache/m01c

Open the reserved 29 events once, after the protocol commit exists:
    python scripts/m01c_path.py .cache/m01c --validate
"""

from __future__ import annotations

import argparse
import hashlib
import json
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
import pandas as pd

FEATURES = ["MP1", "MP2", "ED2", "ED3", "ED4"]
START = pd.Timestamp("2015-01-01")
PRIMARY_HORIZON = 5


def download(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "Macro-Opportunities/0.1 research"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code != 503 or attempt == 3:
                raise
            time.sleep(2 ** attempt)
    raise RuntimeError("Download failed")


def collect(cache: Path) -> None:
    cache.mkdir(parents=True, exist_ok=True)
    sources = {
        "USMPD.xlsx": "https://www.frbsf.org/wp-content/uploads/USMPD.xlsx",
        "DEXUSEU.csv": "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXUSEU",
    }
    for filename, url in sources.items():
        (cache / filename).write_bytes(download(url))


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def regress(y: np.ndarray, columns: list[np.ndarray]) -> np.ndarray:
    matrix = np.column_stack([np.ones(len(y)), *columns])
    return np.linalg.lstsq(matrix, y, rcond=None)[0]


def fit_path_factor(frame: pd.DataFrame) -> tuple[pd.Series, dict]:
    raw = frame[FEATURES].to_numpy(float)
    means = raw.mean(axis=0)
    standard_deviations = raw.std(axis=0, ddof=1)
    standardized = (raw - means) / standard_deviations
    eigenvalues, eigenvectors = np.linalg.eigh(np.cov(standardized, rowvar=False))
    order = np.argsort(eigenvalues)[::-1][:2]
    eigenvalues = eigenvalues[order]
    weights = eigenvectors[:, order]
    factors = standardized @ weights @ np.diag(1 / np.sqrt(eigenvalues))

    effects = np.linalg.lstsq(factors, frame.MP1.to_numpy(float), rcond=None)[0]
    if effects[0] < 0:
        factors = -factors
        weights = -weights
        effects = -effects

    alpha1 = 1 / np.sqrt(1 + (effects[1] / effects[0]) ** 2)
    alpha2 = alpha1 * effects[1] / effects[0]
    beta1 = 1 / np.sqrt(1 + (alpha1 / alpha2) ** 2)
    beta2 = -alpha1 / alpha2 * beta1
    rotation = np.array([[alpha1, beta1], [alpha2, beta2]])
    rotated = factors @ rotation

    target_scale = regress(frame.MP1.to_numpy(float), [rotated[:, 0]])[1]
    target = rotated[:, 0] * target_scale
    path_regression = regress(frame.ED4.to_numpy(float), [target, rotated[:, 1]])
    path_scale = path_regression[2] / path_regression[1]
    path = pd.Series(rotated[:, 1] * path_scale, index=frame.index, name="path")
    parameters = {
        "means": means.tolist(),
        "standard_deviations": standard_deviations.tolist(),
        "eigenvalues": eigenvalues.tolist(),
        "weights": weights.tolist(),
        "rotation": rotation.tolist(),
        "target_scale": float(target_scale),
        "path_scale": float(path_scale),
    }
    return path, parameters


def apply_path_factor(frame: pd.DataFrame, parameters: dict) -> pd.Series:
    raw = frame[FEATURES].to_numpy(float)
    standardized = (raw - np.array(parameters["means"])) / np.array(parameters["standard_deviations"])
    factors = standardized @ np.array(parameters["weights"]) @ np.diag(1 / np.sqrt(parameters["eigenvalues"]))
    rotated = factors @ np.array(parameters["rotation"])
    return pd.Series(rotated[:, 1] * parameters["path_scale"], index=frame.index, name="path")


def summary(values: list[float], seed: int) -> dict:
    array = np.asarray(values, dtype=float)
    draws = np.random.default_rng(seed).choice(array, (50_000, len(array))).mean(axis=1)
    return {
        "n": len(array),
        "mean_bp": float(array.mean()),
        "median_bp": float(np.median(array)),
        "positive_pct": float(100 * (array > 0).mean()),
        "ci95_bp": np.percentile(draws, [2.5, 97.5]).tolist(),
        "without_best_bp": float(np.delete(array, array.argmax()).mean()),
    }


def returns(events: pd.DataFrame, rates: pd.Series, horizon: int, end_before: pd.Timestamp | None = None) -> list[float]:
    values = []
    for date, event in events.iterrows():
        entry_index = rates.index.searchsorted(date, side="right")
        exit_index = entry_index + horizon
        if exit_index >= len(rates):
            continue
        if end_before is not None and rates.index[exit_index] >= end_before:
            continue
        move = 10_000 * (rates.iloc[exit_index] / rates.iloc[entry_index] - 1)
        values.append(float(-np.sign(event.path) * move))
    return values


def run(cache: Path, validate: bool) -> dict:
    statements = pd.read_excel(cache / "USMPD.xlsx", sheet_name="Statements", index_col="Date").sort_index()
    rates = pd.read_csv(cache / "DEXUSEU.csv", index_col=0, parse_dates=[0], na_values=["."]).iloc[:, 0].dropna().sort_index()
    events = statements.query("Unscheduled == 0")
    events = events[(events.index >= START) & (events.index <= rates.index.max())].dropna(subset=FEATURES)
    reserve_index = int(len(events) * 0.70)
    reserve_start = events.index[reserve_index]
    development = events.iloc[:reserve_index].copy()
    reserve = events.iloc[reserve_index:].copy()
    development["path"], parameters = fit_path_factor(development)
    reserve["path"] = apply_path_factor(reserve, parameters)

    development_results = {}
    for horizon in (1, 3, 5, 10, 20):
        development_results[str(horizon)] = summary(
            returns(development, rates, horizon, end_before=reserve_start), seed=100 + horizon
        )

    result = {
        "model": "M01-C GSS path factor, post-2015 scheduled FOMC",
        "created": "2026-12-14",
        "primary_horizon": PRIMARY_HORIZON,
        "success_rule": "The lower bound of the event-bootstrap 95% CI for the reserved five-session gross mean must exceed zero.",
        "events": len(events),
        "development_events": len(development),
        "reserved_events": len(reserve),
        "reserve_start": reserve_start.date().isoformat(),
        "development": development_results,
        "parameters": parameters,
        "source_sha256": {
            name: sha256(cache / name) for name in ("USMPD.xlsx", "DEXUSEU.csv")
        },
    }
    if validate:
        primary = summary(returns(reserve, rates, PRIMARY_HORIZON), seed=1505)
        result["validation"] = {
            "primary": primary,
            "passed": primary["ci95_bp"][0] > 0,
            "opened_once": "2026-12-14",
        }
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("cache", type=Path)
    parser.add_argument("--collect", action="store_true")
    parser.add_argument("--validate", action="store_true")
    arguments = parser.parse_args()
    if arguments.collect:
        collect(arguments.cache)
    print(json.dumps(run(arguments.cache, arguments.validate), ensure_ascii=False, allow_nan=False, indent=2))
