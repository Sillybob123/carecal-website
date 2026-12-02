#!/bin/bash
# Build the seamless hero background loop (assets/video/carecalendar-hero-loop.mp4) from the four
# caption-free render chunks h1.mp4 to h4.mp4 (film time 6.0 to 52.0 s). See the README, "Hero background loop".
# Usage: bash build_loop.sh <folder with h1-h4.mp4>   (writes master.mp4 and loop.mp4 there)
set -euo pipefail
cd "${1:-.}"
CRF="${CRF:-27}"
printf "file '%s'\n" h1.mp4 h2.mp4 h3.mp4 h4.mp4 > concat.txt
[ -f master.mp4 ] || ffmpeg -v error -y -f concat -safe 0 -i concat.txt -c copy master.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 master.mp4
# The loop runs master[H..46]. Its last D seconds (the fanned phones) fade into its first D seconds
# (the single phone rising into place), the same kind of cut the film itself uses between shots,
# so the end flows straight back into the start. ROT shifts the first frame to a settled phone.
H="${H:-0.2}"; D="${D:-0.4}"; ROT="${ROT:-0.8}"
BODY_END=46; HEAD_END=$(python3 -c "print($H+$D)")
BLEN=$(python3 -c "print($BODY_END-$H-$D)"); OFF=$(python3 -c "print($BODY_END-$H-$D-$D)")
ffmpeg -v error -y -i master.mp4 -filter_complex "\
[0:v]split[m1][m2];\
[m1]trim=start=$HEAD_END:end=$BODY_END,setpts=PTS-STARTPTS[body];\
[m2]trim=start=$H:end=$HEAD_END,setpts=PTS-STARTPTS[head];\
[body][head]xfade=transition=fade:duration=$D:offset=$OFF,split[x1][x2];\
[x1]trim=start=$ROT:end=$BLEN,setpts=PTS-STARTPTS[a];\
[x2]trim=start=0:end=$ROT,setpts=PTS-STARTPTS[b];\
[a][b]concat=n=2:v=1:a=0,format=yuv420p[out]" \
  -map "[out]" -an -c:v libx264 -preset slow -crf "$CRF" -profile:v high -level 4.1 \
  -g 60 -keyint_min 30 -r 30 -movflags +faststart \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  "${OUT:-loop.mp4}"
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,nb_frames,pix_fmt -of compact "${OUT:-loop.mp4}"
