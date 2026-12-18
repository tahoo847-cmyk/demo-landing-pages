#!/usr/bin/env bash
# Renders scenes sequentially: ./render_queue.sh <out_root> scene1 scene2 ...
BL="${BLENDER:-/d/blender-4.5.14-windows-x64/blender.exe}"
OUT="$1"; shift
DIR="$(cd "$(dirname "$0")" && pwd)"
for s in "$@"; do
  echo "=== $s $(date +%T)"
  "$BL" -b -P "$DIR/$s.py" -- "$OUT/$s" --resume 2>&1 | grep -E "\[kit\]|Error|Traceback" | grep -v "frame [0-9]*/" 
  echo "=== done $s $(date +%T)"
done
