# S-Log3 Look-Finder

Browser-Tool für die **Sony A6700** (S-Log3 / S-Gamut3.Cine): Clip laden, analysieren, passende Looks vorschlagen lassen, als `.cube`-LUT exportieren.

Live: https://creecha1.github.io/slog-look-finder/

## Benutzung
1. Clip (oder mehrere Standbilder) in die Seite ziehen. Alles bleibt lokal im Browser, nichts wird hochgeladen.
2. Analyse (16 Frames): Belichtung, Dynamik, Farbstich, Sättigung, Hauttöne/Grün/Blau.
3. Top-3-Looks mit Begründung, alle 11 Looks mit Live-Thumbnails; Feinjustierung per Regler; Vorher/Nachher/Split.
4. Export: `.cube` als **Komplett-LUT** (S-Log3/S-Gamut3.Cine → Rec.709 + Look) oder **Nur-Look** (Rec.709 → Rec.709). Dazu ein fertiger ffmpeg-Befehl.
5. „✕ Reset“ entfernt das geladene Video aus dem Speicher.

Empfohlen: **Safari auf macOS** (H.265 10-bit 4:2:2). In Chrome ggf. Standbilder per ffmpeg: 
`ffmpeg -i CLIP.MP4 -vf "fps=1/4,scale=1280:-1:in_color_matrix=bt709:in_range=limited:out_range=full" frame_%03d.png`

## DaVinci Resolve
LUT auf den Clip legen. Weicht der Look von der Vorschau ab, die **Pegel-Variante B** (Video-Level normalisiert) testen: Resolve rechnet bei „Data Levels: Video“ den Pegel vor der LUT um.

## Technik
- Decode: S-Log3 (Sony-Formel, Codewerte/1023) → linear; S-Gamut3.Cine → Rec.709 per 3×3-Matrix.
- Basis-Kurve: sanfte Highlight-Rolloff, Mittelgrau 0,18 → ca. 0,458 (Gamma 2.4).
- Look-Stufe: Kontrast um Pivot, Schatten-/Highlight-Tönung, Sättigung, Lift/Weißpunkt, Gamma, Mono.
- Vorschau und LUT nutzen dieselbe Funktion (33³ trilinear).
- Looks sind parametrisch gebaut, keine Nachbildung bestimmter Film-LUTs. Nur S-Gamut3.Cine ist umgesetzt.

## Tests
`node tests/smoke.js` (Playwright + ffmpeg) und `tests/ffmpeg-check.sh look.cube`.
