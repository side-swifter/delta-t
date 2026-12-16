# Air and Liquid at Heat V3 quality: original scenes, cameras and lights (rig.py, extra.py),
# take.py render settings, 90 frames with smoothstep camera motion.
import sys,os
which=sys.argv[-1]
exec(open('rig.py').read().split('s.render.filepath')[0])
s.cycles.samples=6;s.cycles.max_bounces=2;s.render.resolution_x=1600;s.render.resolution_y=900
s.render.use_persistent_data=True;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=97
s.cycles.seed=23;s.cycles.sample_clamp_indirect=2
paths={'water':((2.7,-4.4,4.15),(-1.9,-4.6,3.6),(-.25,-.6,2.23),(-.47,-.6,2.49),65),
       'air':((3,-4,9),(-1,-2,10),(1.3,1,.3),(0,0,.3),58)}
if which=='air':
  exec("for ob in list"+open("extra.py").read().split("for ob in list")[1].split("s.render.filepath=")[0])
start,end,target,last,lens=paths[which]
blades=[a for a in s.objects if a.name.startswith('blade')]
os.makedirs('take-'+which,exist_ok=True)
for idx in range(90):
  t=idx/89;u=t*t*(3-2*t)
  o.location=Vector(start).lerp(Vector(end),u);aim(o,Vector(target).lerp(Vector(last),u));o.data.lens=lens
  for ob in blades:ob.rotation_euler.z=-u*1.75
  s.render.filepath=os.path.abspath('take-%s/%03d.jpg'%(which,idx));b.ops.render.render(write_still=True)
