# Web re-render of Air and Liquid (Dec 2026)

The original Air and Liquid films were 1024x576 at 2 samples, then encoded to 896x504 with heavy filtering. These scripts re-render them from the original scenes (`../rig.py`, `../extra.py`) with the same cameras, lights and materials, at Heat V3's settings from `../take.py`: 1600x900, 6 samples, 2 bounces, seed 23, indirect clamp 2, 90 frames with smoothstep camera motion between the original start and end shots.

Run from a folder that holds copies of `rig.py` and `extra.py` (the scripts read them by relative path), with Blender 4.3:

```sh
blender -b -P films.py -- water   # writes take-water/000.jpg ... 089.jpg
blender -b -P films.py -- air     # writes take-air/
./grade.sh water liquid "" 1024    # Liquid: film, poster, 1024px phone frames
./grade.sh air air 228 1280        # Air: film, poster, 1280px frames and a 600x900 portrait crop
```

`grade.sh` uses Heat V3's grade from `../heat/encode.sh` with lighter denoising and more grain (approved by Akshay on 2026-12-16), then Heat V3's deploy encode (7200k, GOP 10).
