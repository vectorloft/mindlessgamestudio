#!/usr/bin/env bash
# Developer-only: repack the existing guard sprites for menus, never combat.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
names=(unused chef-sear special-delivery dr-drill pipe-wrench torque coach-pain auditor sprint-lord hr boss intern office-manager product-manager scrum-master director vp cfo double-shot night-shift last-call)
for id in {1..20}; do
  src="assets/${names[$id]}-sprites.webp"
  if [ "$id" = 1 ]; then crop='444x444+0+443'
  elif [ "$id" = 9 ]; then crop='418x627+0+0'
  else crop='512x512+0+0'
  fi
  # Preserve the source cell's placement. HR's rectangular menu box restores
  # its original aspect ratio when drawing the square atlas cell.
  magick "$src" -crop "$crop" +repage -resize 384x384! "$TMP/$id.png"
done
for group in corporate side; do
  if [ "$group" = corporate ]; then ids=(11 12 9 13 8 14 15 16 17 10); else ids=(1 2 3 4 5 6 7 18 19 20); fi
  cells=(); for id in "${ids[@]}"; do cells+=("$TMP/$id.png"); done
  magick montage "${cells[@]}" -tile 5x2 -geometry 384x384+0+0 -background none -define webp:alpha-quality=95 -quality 87 "assets/menu-$group.webp"
done
