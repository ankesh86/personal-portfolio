#!/usr/bin/env bash
# Export the miniature used behind the homepage copy. Linux or WSL.
set -euo pipefail
cd "$(dirname "$0")/.."
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
WIDTH=${WIDTH:-1440}
FPS=${FPS:-24}
AA=${AA:-2}
H=$((WIDTH*9/16))
mkdir -p exports
g++ -fopenmp -std=c++17 -march=native -ffast-math -O3 tools/hero/render.cpp -o "$WORK/render"
HERO=1 node --max-old-space-size=3072 tools/bake.js "$WORK" "$FPS" "$WIDTH"
python3 tools/font.py "$WORK"
OMP_NUM_THREADS=${THREADS:-4} "$WORK/render" "$WORK" ambient "$AA" | ffmpeg -y -loglevel error -s "${WIDTH}x${H}" -pix_fmt rgb24 -r "$FPS" -f rawvideo -i - -vf 'eq=contrast=1.04:saturation=1.035' -an -pix_fmt yuv420p -c:v libx264 -threads 4 -preset fast -crf 19 -maxrate 1860k -bufsize 2700k -movflags faststart exports/grid-loop.mp4
