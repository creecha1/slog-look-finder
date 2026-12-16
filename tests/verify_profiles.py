#!/usr/bin/env python3
"""Prüft Kurven und Matrizen der App gegen colour-science.
Aufruf: pip install colour-science numpy ; node tests/dump_profiles.js > /tmp/p.json ; python tests/verify_profiles.py /tmp/p.json"""
import json, sys, numpy as np, warnings
warnings.filterwarnings('ignore')
from colour.models import (RGB_COLOURSPACES as C, log_decoding_SLog2, log_decoding_SLog3, log_encoding_SLog2, log_encoding_SLog3)
d = json.load(open(sys.argv[1])); ok = True
r709 = C['ITU-R BT.709']
def mat(n): return np.linalg.inv(r709.matrix_RGB_to_XYZ) @ C[n].matrix_RGB_to_XYZ
ref = {'slog3cine': (log_decoding_SLog3, log_encoding_SLog3, 'S-Gamut3.Cine'), 'slog2': (log_decoding_SLog2, log_encoding_SLog2, 'S-Gamut')}
for k, (dec, enc, gam) in ref.items():
    P = d[k]; codes = np.array([c for c, _ in P['dec']]); js = np.array([v for _, v in P['dec']])
    # Eingang der App ist Code/1023; colour nutzt dieselbe Konvention für beide Kurven.
    x = codes / 1023.0
    r = dec(x)  # colour-SLog2 wendet den Video-Pegel-Bezug (legal_to_full) intern an
    err = np.max(np.abs(r - js) / (np.abs(r) + 1e-3)); ok &= err < 1e-3
    print(f'{k}: Dekodierung max. rel. Abweichung {err:.2e}', 'OK' if err < 1e-3 else 'FEHLER')
    m_err = np.max(np.abs(np.array(P['M']).reshape(3, 3) - mat(gam))); ok &= m_err < 1e-6
    print(f'{k}: Matrix ({gam}) max. Abweichung {m_err:.1e}', 'OK' if m_err < 1e-6 else 'FEHLER')
    g = float(enc(0.18)); print(f'{k}: 18 % Grau Code {g*1023:.1f} (App {P["grey"]*1023:.1f})'); ok &= abs(g - P['grey']) < 1e-4
    for y, e in P['enc']:
        ce = float(enc(y)); ok &= abs(ce - e) < 1e-4
print('GESAMT:', 'OK' if ok else 'FEHLER'); sys.exit(0 if ok else 1)
