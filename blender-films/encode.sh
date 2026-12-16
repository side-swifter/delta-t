for pair in heat:plate water:liquid air:air; do 
 src=${pair%:*}; dst=${pair#*:}
 until test -s frames/${src}041.jpg;do sleep 2;done
 ffmpeg -loglevel error -y -framerate 24 -i frames/$src%03d.jpg -vf 'hqdn3d=3:2:4:3,format=yuv420p' -threads 3 -c:v libx264 -g 4 -bf 0 -crf 22 -movflags faststart repo/website/public/study/$dst.mp4
done
