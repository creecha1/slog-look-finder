#!/usr/bin/env bash
# Prüft den ffmpeg-Render-Befehl: S-Log3 Code 420 (18 % Grau, Video-Level) -> erwartet Y≈466 (10 bit) mit Look "Natürlich".
# Voraussetzung: look.cube (Komplett-LUT, Variante A) im aktuellen Ordner.
set -e
ffmpeg -v error -y -f lavfi -i "color=c=gray:s=64x64:d=1,format=yuv422p10le,geq=lum='420':cb='512':cr='512'" -pix_fmt yuv422p10le -c:v ffv1 /tmp/in.mkv
ffmpeg -v error -y -i /tmp/in.mkv -vf "setparams=range=pc,scale=out_color_matrix=bt709,format=gbrp16le,lut3d=file=look.cube:interp=tetrahedral,scale=out_range=tv:out_color_matrix=bt709,format=yuv422p10le" -c:v ffv1 /tmp/out.mkv
ffmpeg -v error -i /tmp/out.mkv -frames:v 1 -vf "crop=2:2:30:30" -f rawvideo -pix_fmt yuv422p10le - | python3 -c "import sys,struct;d=sys.stdin.buffer.read();print('Y 10bit:',struct.unpack('<H',d[:2])[0])"
