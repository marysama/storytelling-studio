#!/usr/bin/env bash
# QC file final: durasi, resolusi, black/freeze, loudness, QA sheet.
set -e
F="${1:?file mp4}"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- black/freeze (kosong = bersih)"
ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ffmpeg -v error -y -i "$F" -vf "fps=2,scale=180:-1,tile=10x4" -frames:v 1 qa_sheet.jpg
echo "QA sheet: qa_sheet.jpg"
