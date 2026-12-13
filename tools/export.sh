#!/usr/bin/env bash
# Linux or WSL, with Node 20+, GCC, OpenMP, Python 3, Pillow and FFmpeg on PATH.
set -euo pipefail
cd "$(dirname "$0")/.."
W=${WIDTH:-1920}
H=$((W*9/16))
FPS=${FPS:-30}
AA=${AA:-2}
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p exports
g++ -fopenmp -std=c++17 -march=native -ffast-math -O3 tools/render.cpp -o "$WORK/renderer"
node --max-old-space-size=3072 tools/bake.js "$WORK" "$FPS" "$W"
python3 tools/font.py "$WORK"
for film in story ambient; do
 OMP_NUM_THREADS=${THREADS:-4} "$WORK/renderer" "$WORK" "$film" "$AA" |
 ffmpeg -loglevel error -y -f rawvideo -s "${W}x${H}" -pix_fmt rgb24 -r "$FPS" -i - -an -c:v libx264 -threads 4 -preset veryfast -pix_fmt yuv420p -crf 17 -movflags +faststart "exports/Grid-$film.mp4"
 if [[ "${FALLBACK:-0}" == 1 ]]; then
  ffmpeg -y -loglevel error -i "exports/Grid-$film.mp4" -vf 'scale=1280:720:flags=lanczos' -pix_fmt yuv420p -c:v libx264 -threads 4 -preset fast -crf 21 -maxrate 1880k -bufsize 2300k -movflags +faststart "grid/$film.mp4"
 fi
done
