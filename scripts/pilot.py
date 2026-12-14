"""M01 exploratorio, mediodía NY. Python 3.12 + pandas, numpy y openpyxl.
python pilot.py USMPD.xlsx DEXUSEU.csv > pilot.json
https://www.frbsf.org/wp-content/uploads/USMPD.xlsx
https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXUSEU
Se fija la muestra de desarrollo para que futuras descargas no abran la reserva.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd


def summary(x):
    x = np.asarray(x, dtype=float)
    draws = np.random.default_rng(123).choice(x, (20000, len(x))).mean(axis=1)
    return dict(n=len(x), mean_bp=x.mean(), median_bp=np.median(x),
                positive_pct=100 * (x > 0).mean(),
                ci95_bp=np.percentile(draws, [2.5, 97.5]).tolist(),
                without_best_bp=np.delete(x, x.argmax()).mean())


def run(book, rates):
    events = pd.read_excel(book, sheet_name='Monetary Events', index_col='Date').sort_index()
    events = events.loc[:'2026-12-09'].query('PC == 1 and Unscheduled == 0')
    assert events.index.is_unique and len(events) == 95
    dev = events.iloc[:66]
    assert dev.index[-1] == pd.Timestamp('2023-05-03')
    fx = pd.read_csv(rates, index_col=0, parse_dates=[0], na_values=['.']).DEXUSEU.sort_index()
    # Proxy de sesiones: fechas H.10 con cotización publicada, sin interpolación.
    fx = fx[fx.index < events.index[66]].dropna()
    assert fx.index.is_unique and (fx > 0).all()
    report = dict(source_sha256=[hashlib.sha256(Path(p).read_bytes()).hexdigest()
                                for p in (book, rates)], reserved=29,
                  model='M01-noon gross exploratory', horizons={})
    for h in [5, 1, 3, 10, 20]:
        rows, skipped = [], {}
        for date, event in dev.iterrows():
            i = fx.index.searchsorted(date, side='right')
            if pd.isna(event.UST2Y) or event.UST2Y == 0:
                skipped[str(date.date())] = 'missing or flat yield'
                continue
            if i + h >= len(fx):
                skipped[str(date.date())] = 'outside development window'
                continue
            ret = 10000 * (fx.iloc[i+h] / fx.iloc[i] - 1)
            rows.append(dict(event=str(date.date()), entry=str(fx.index[i].date()),
                             exit=str(fx.index[i+h].date()), long=ret, short=-ret,
                             signal=-np.sign(event.UST2Y)*ret,
                             momentum=np.sign(event.EURUSD)*ret if pd.notna(event.EURUSD) else None))
        table = pd.DataFrame(rows)
        report['horizons'][h] = dict(
            stats={k: summary(table[k].dropna()) for k in ['signal','long','short','momentum']},
            annual=table.groupby(table.event.str[:4]).signal.agg(['size','mean']).to_dict('index'),
            excluded=skipped, rows=rows)
    return report


if __name__ == '__main__':
    print(json.dumps(run(*sys.argv[1:]), allow_nan=False, indent=2))
