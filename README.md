# S-Log3 Look-Finder

Browser-Tool für **Sony-Kameras** (S-Log3 / S-Gamut3.Cine bzw. S-Log2 / S-Gamut): Kamera wählen, Clip laden, analysieren, passende Looks vorschlagen lassen, als `.cube`-LUT exportieren.

Live: https://creecha1.github.io/slog-look-finder/

## Kameras
Oben die Kamera wählen, das Profil legt die App fest (laut Sony-Hilfeseiten): 
- **S-Log3 / S-Gamut3.Cine:** A6700, A6500, A6300, ZV-E10, ZV-E10 II, ZV-1, ZV-1 II, ZV-1A, ZV-1F, α7 V, α7 IV, α7 III, α7C, α7C II, α7CR, α7S III, α7S II, α7R III/IV/V/VI
- **S-Log2 / S-Gamut** (kein S-Log3 vorhanden): α7 II, α7S, α7R II

Bei Kameras, die beide Profile können, nimmt die App S-Log3 (Sony-Preset PP8) an. Material in S-Log2 oder S-Gamut3 würde dort falsch gerechnet. Die erste α7/α7R ist nicht enthalten (keine Sony-Hilfeseite gefunden, kein S-Log belegt). Bei der α7S III gibt es S-Log2 nur bis Firmware 3.x.

## Benutzung
1. Clip (oder mehrere Standbilder) in die Seite ziehen. Alles bleibt lokal im Browser, nichts wird hochgeladen.
2. Analyse (16 Frames): Belichtung, Dynamik, Farbstich, Sättigung, Hauttöne/Grün/Blau.
3. Top-3-Looks mit Begründung, alle 11 Looks mit Live-Thumbnails; Feinjustierung per Regler; Vorher/Nachher/Split.
4. Export: `.cube` als **Komplett-LUT** (S-Log3/S-Gamut3.Cine → Rec.709 + Look) oder **Nur-Look** (Rec.709 → Rec.709). Dazu ein fertiger ffmpeg-Befehl.
5. „✕ Reset“ entfernt das geladene Video aus dem Speicher.

Empfohlen: **Safari auf macOS** (H.265 10-bit 4:2:2). In Chrome ggf. Standbilder per ffmpeg: 
`ffmpeg -i CLIP.MP4 -vf "fps=1/4,scale=1280:-1:in_color_matrix=bt709:in_range=limited:out_range=full" frame_%03d.png`

## DaVinci Resolve
LUT auf den Clip legen. Standard ist **Pegel-Variante B** (Video-Level normalisiert): Resolve rechnet bei „Data Levels: Video/Auto“ den Pegel vor der LUT um, B gleicht das aus (an der A6700 in Resolve getestet, B war näher an der Vorschau). Weicht der Look ab, **Variante A** (rohe Codewerte) probieren, etwa bei Data Levels „Full“.

## Technik
- Decode: S-Log3 (Sony-Formel, Codewerte/1023) bzw. S-Log2 (Video-Pegel, Mittelgrau = Code 347) → linear; S-Gamut3.Cine bzw. S-Gamut → Rec.709 per 3×3-Matrix.
- Kurven und Matrizen sind gegen `colour-science` geprüft (`tests/verify_profiles.py`).
- Basis-Kurve: sanfte Highlight-Rolloff, Mittelgrau 0,18 → ca. 0,458 (Gamma 2.4).
- Look-Stufe: Kontrast um Pivot, Schatten-/Highlight-Tönung, Sättigung, Lift/Weißpunkt, Gamma, Mono.
- Vorschau und LUT nutzen dieselbe Funktion (33³ trilinear).
- Looks sind parametrisch gebaut, keine Nachbildung bestimmter Film-LUTs. S-Gamut3 (ohne .Cine) ist nicht umgesetzt.

## Tests
`node tests/smoke.js` (Playwright + ffmpeg), `tests/ffmpeg-check.sh look.cube` und Profil-Prüfung: `node tests/dump_profiles.js > p.json && python tests/verify_profiles.py p.json` (benötigt `colour-science`).

[Impressum](impressum.html)
