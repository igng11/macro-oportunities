"""M04 exploratory pilot using public-domain XAU/USD and official FRED data.

Collect data with:
    python scripts/m04_pilot.py --collect .cache/m04 > m04.json

The reserve is never included in the reported statistics. The XAU/USD daily
series is downloaded from the public-domain tohaitrieu/market-history project.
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

START = pd.Timestamp("2013-01-01")


def collect(cache: Path) -> None:
    cache.mkdir(parents=True, exist_ok=True)
    urls = {
        "GOLD-D1.csv": "https://raw.githubusercontent.com/tohaitrieu/market-history/master/data/commodities/GOLD/GOLD-D1.csv",
        "DFII10.csv": "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFII10",
        "DTWEXBGS.csv": "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DTWEXBGS",
    }
    for filename, url in urls.items():
        request = urllib.request.Request(url, headers={"User-Agent": "Macro-Opportunities/0.1 research"})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(request, timeout=60) as response:
                    (cache / filename).write_bytes(response.read())
                break
            except urllib.error.HTTPError as error:
                if error.code != 503 or attempt == 3:
                    raise
                time.sleep(2 ** attempt)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def summary(values: pd.Series) -> dict:
    array = values.dropna().to_numpy(float)
    draws = np.random.default_rng(404).choice(array, (20_000, len(array))).mean(axis=1)
    return {
        "n": len(array),
        "mean_bp": float(array.mean()),
        "median_bp": float(np.median(array)),
        "positive_pct": float(100 * (array > 0).mean()),
        "ci95_bp": np.percentile(draws, [2.5, 97.5]).tolist(),
        "without_best_bp": float(np.delete(array, array.argmax()).mean()),
    }


def load_series(cache: Path) -> tuple[pd.Series, pd.Series, pd.Series]:
    gold = pd.read_csv(cache / "GOLD-D1.csv", parse_dates=["Time"])
    prices = gold.assign(date=gold.Time.dt.normalize()).set_index("date").Close.sort_index()
    prices = prices[prices.index >= START]
    real_yield = pd.read_csv(cache / "DFII10.csv", index_col=0, parse_dates=[0], na_values=["."]).iloc[:, 0].dropna()
    dollar = pd.read_csv(cache / "DTWEXBGS.csv", index_col=0, parse_dates=[0], na_values=["."]).iloc[:, 0].dropna()
    return prices, real_yield, dollar


def run(cache: Path) -> dict:
    prices, real_yield, dollar = load_series(cache)
    real_change = real_yield.diff(5)
    weekly = real_change.groupby(real_change.index.to_period("W-FRI")).last().dropna()
    weekly.index = weekly.index.end_time.normalize()
    weekly = weekly[(weekly.index >= prices.index.min()) & (weekly.index <= prices.index.max())]
    candidates = weekly[weekly != 0]
    reserve_start = candidates.index[int(len(candidates) * 0.70)]
    development = candidates[candidates.index < reserve_start]
    dollar_change = dollar.diff(5)
    weekly_dollar = dollar_change.groupby(dollar_change.index.to_period("W-FRI")).last().dropna()
    weekly_dollar.index = weekly_dollar.index.end_time.normalize()
    combined = pd.concat([weekly.rename("real"), weekly_dollar.rename("dollar")], axis=1).dropna()
    combined = combined[(combined.real != 0) & (combined.dollar != 0)]
    combined = combined[np.sign(combined.real) == np.sign(combined.dollar)]
    combined = combined[combined.index < reserve_start]

    def evaluate(signal_rows: pd.DataFrame, available_days: int) -> dict:
        horizons = {}
        for horizon in (1, 3, 5, 10, 20):
            rows = []
            for decision, values in signal_rows.iterrows():
                available = decision + pd.Timedelta(days=available_days)
                entry_index = prices.index.searchsorted(available, side="right")
                exit_index = entry_index + horizon
                if entry_index < 6 or exit_index >= len(prices) or prices.index[exit_index] >= reserve_start:
                    continue
                forward = 10_000 * (prices.iloc[exit_index] / prices.iloc[entry_index] - 1)
                prior = prices.iloc[entry_index - 1] / prices.iloc[entry_index - 6] - 1
                rows.append({
                    "decision": decision.date().isoformat(),
                    "entry": prices.index[entry_index].date().isoformat(),
                    "exit": prices.index[exit_index].date().isoformat(),
                    "real_yield_change_pp": float(values.real),
                    "dollar_change": float(values.dollar) if pd.notna(values.dollar) else None,
                    "signal": float(-np.sign(values.real) * forward),
                    "always_long": float(forward),
                    "gold_momentum": float(np.sign(prior) * forward),
                })
            table = pd.DataFrame(rows)
            horizons[str(horizon)] = {
                "stats": {column: summary(table[column]) for column in ("signal", "always_long", "gold_momentum")},
                "annual": table.assign(year=table.decision.str[:4]).groupby("year").signal.agg(["size", "mean"]).to_dict("index"),
                "rows": rows,
            }
        return horizons

    real_rows = development.to_frame("real").assign(dollar=np.nan)
    horizons = evaluate(real_rows, available_days=0)
    combined_horizons = evaluate(combined, available_days=3)

    files = [cache / "GOLD-D1.csv", cache / "DFII10.csv", cache / "DTWEXBGS.csv"]
    return {
        "model": "M04-A weekly real-yield direction",
        "created": "2026-12-14",
        "price_start": prices.index.min().date().isoformat(),
        "price_end": prices.index.max().date().isoformat(),
        "reserve_start": reserve_start.date().isoformat(),
        "development_decisions": len(development),
        "reserved_decisions": len(candidates[candidates.index >= reserve_start]),
        "combined_development_decisions": len(combined),
        "source_sha256": {path.name: sha256(path) for path in files},
        "horizons": horizons,
        "combined_horizons": combined_horizons,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("cache", type=Path)
    parser.add_argument("--collect", action="store_true")
    arguments = parser.parse_args()
    if arguments.collect:
        collect(arguments.cache)
    print(json.dumps(run(arguments.cache), ensure_ascii=False, allow_nan=False, indent=2))
