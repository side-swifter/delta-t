exec(open('rig.py').read().split('s.render.filepath')[0])
import os
s.cycles.samples=32;s.cycles.max_bounces=2;s.render.resolution_x=1536;s.render.resolution_y=864;s.render.use_persistent_data=True;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=96
def film(name,start,end,target,last,lens):
 blades=[a for a in s.objects if a.name.startswith('blade')]
 for i in range(1):
  t=i/41;o.location=Vector(start).lerp(Vector(end),t);aim(o,Vector(target).lerp(Vector(last),t));o.data.lens=lens
  for ob in blades:ob.rotation_euler.z=-t*1.75
  s.render.filepath=os.path.abspath('clean/'+name+'%03d.jpg'%i);b.ops.render.render(write_still=True)
film('heat',(6,-9,10),(2,-7,7),(0,0,1.6),(-.2,-.4,1.7),54)
film('water',(2.7,-4.4,4.15),(-1.9,-4.6,3.6),(-.25,-.6,2.23),(-.47,-.6,2.49),65)
exec("for ob in list"+open("extra.py").read().split("for ob in list")[1].split("s.render.filepath=")[0])
film('air',(3,-4,9),(-1,-2,10),(1.3,1,.3),(0,0,.3),58)
