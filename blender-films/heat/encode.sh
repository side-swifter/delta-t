#!/bin/bash
set -e
ffmpeg -y -loglevel error -framerate 24 -i take/%03d.jpg -vf 'format=yuv420p,split[a][b];[a]median=radius=1,bilateral=sigmaS=1.5:sigmaR=0.095[c];[c][b]blend=all_expr=0.76*A+0.24*B,hqdn3d=4:3:3:2,eq=contrast=0.97:saturation=0.85,noise=alls=3:allf=u' -threads 5 -c:v libx264 -preset fast -crf 19 -g 4 -bf 0 -movflags faststart dist/heat.mp4
ffmpeg -y -loglevel error -i dist/heat.mp4 -frames:v 1 -quality 90 dist/start.webp
