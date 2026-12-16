#!/bin/bash
# grade.sh <render-name> <site-name> [portrait-crop-x] [frame-width]: grade take-<render-name>/, encode like Heat V3,
# export the poster and phone frames into website/public/study (override with W=...).
set -e
src=$1; d=$2; W=${W:-$(cd "$(dirname "$0")/../../website/public/study" && pwd)}
F="format=yuv420p,split[a][b];[a]median=radius=1,bilateral=sigmaS=1.5:sigmaR=0.095[c];[c][b]blend=all_expr=0.76*A+0.24*B,hqdn3d=2:2:2:1,eq=contrast=0.97:saturation=0.85,noise=alls=8:allf=t+u"
rm -rf graded-$src && mkdir graded-$src
ffmpeg -loglevel error -y -framerate 24 -i take-$src/%03d.jpg -vf "$F" -pix_fmt rgb24 -start_number 0 graded-$src/%03d.png
ffmpeg -loglevel error -y -framerate 24 -i graded-$src/%03d.png -vf format=yuv420p -c:v libx264 -b:v 7200k -maxrate 7800k -bufsize 1800k -preset slow -g 10 -bf 0 -movflags faststart -threads 2 $W/$d-v2.mp4
ffmpeg -loglevel error -y -i graded-$src/000.png -c:v libwebp -quality 80 $W/$d-v2.webp
rm -rf $W/frames/$d-v2 && mkdir -p $W/frames/$d-v2
ffmpeg -loglevel error -y -start_number 0 -i graded-$src/%03d.png -vf scale=${4:-1280}:-2:flags=lanczos -c:v libwebp -quality 78 -compression_level 5 -start_number 1 $W/frames/$d-v2/%02d.webp
if [ "$3" ]; then rm -rf $W/frames/$d-v2-portrait && mkdir -p $W/frames/$d-v2-portrait
 ffmpeg -loglevel error -y -start_number 0 -i graded-$src/%03d.png -vf "crop=600:900:$3:0" -c:v libwebp -quality 78 -compression_level 5 -start_number 1 $W/frames/$d-v2-portrait/%02d.webp; fi
