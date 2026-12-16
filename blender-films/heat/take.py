exec(open('rig.py').read().split('s.render.filepath')[0])
import os
s.cycles.samples=6;s.cycles.max_bounces=2;s.render.resolution_x=1600;s.render.resolution_y=900;s.render.use_persistent_data=True;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=97
s.cycles.seed=23
s.cycles.sample_clamp_indirect=2
for i in [0,44,89]+[j for j in range(90) if j not in (0,44,89)]:
 t=i/89;u=t*t*(3-2*t)
 o.location=(6-7*u,-9+3.7*u,10-5.8*u)
 aim(o,(.32-.79*u,-.65*u,1.62+.84*u));o.data.lens=53+12*u
 s.render.filepath=os.path.abspath('take/%03d.jpg'%i);b.ops.render.render(write_still=True)
