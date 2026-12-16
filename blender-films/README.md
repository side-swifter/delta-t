# Delta-T film sources

These are the recovered original scripts for the Blender films. Blender 4.3.2, Cycles CPU, FFmpeg 7.1.6. No external textures or native .blend file are required. The scripts reset the Blender scene. Run them in a fresh background process with this folder as the working directory. Keep the original formatting because several scripts extract source by splitting literal strings.

## Render

Create frames/, clean/, take/ and dist/ before running the corresponding steps. Existing renders can be overwritten.

| Film | Command | Output |
|---|---|---|
| Plate still | `blender -b -t 8 -P rig.py` | plate.png |
| Inlet and rotor stills | `blender -b -t 8 -P extra.py` | liquid.png and air.png |
| Original Heat and Liquid | `blender -b -t 8 -P film.py` | frames/heat000–041.jpg and frames/water000–041.jpg |
| Air | `blender -b -t 8 -P rotor.py` | frames/air000–041.jpg |
| Higher sample posters | `blender -b -t 7 -P still.py` | clean/heat000.jpg, water000.jpg and air000.jpg |
| Heat V3 | `blender -b -t 8 -P take.py` | take/000–089.jpg |

**Known original failure.** film.py finishes Heat and Liquid, then throws a SyntaxError at line 12 while extracting Air geometry. Use rotor.py for Air. Check for all 42 frames per sequence before encoding. The original files are preserved unchanged, including duplicate copies in poc/ and heat/.

For higher resolution, the animation overrides are in film.py and rotor.py, not just rig.py. Both use 1024 × 576, two samples and two bounces. Maintain the 16:9 aspect ratio. Keep extra.py geometry, rig.py materials and lights, camera targets, focal lengths and rotor travel unchanged for the same composition.

## Encode

Run `bash soft` from this folder for the historical final Air, Liquid and Plate encodes. It waits for frame 041 of each sequence and explicitly scales to 896 × 504. For higher resolution, change the scale and bitrate in a working copy. The older encode.sh and compact passes write under repo/website/public/study/ relative to the working directory. That historical path is not created here.

For Heat V3 run `bash heat/encode.sh` from this folder. It reads take/ and writes dist/heat.mp4 and dist/start.webp. The final deployment command was issued directly in the original workspace, one level above the preview's heat/ directory. Its original text follows. When running from this folder with the layout above, the input is dist/heat.mp4.

```bash
ffmpeg -loglevel error -y -i heat/dist/heat.mp4 -c:v libx264 -b:v 7200k -maxrate 7800k -bufsize 1800k -preset slow -g 10 -bf 0 -movflags faststart -threads 6 deploy.mp4
```

publish/website/scripts/heat.mjs is an archival copy of the deployment assembly step. It expects the historical website media parts and checks the original hash. It is not a renderer.

The render logs, binary frames and encoded masters are separate from this source folder.
