exec(open('rig.py').read().split('s.render.filepath')[0])
import os
s.cycles.samples=2;s.cycles.max_bounces=2;s.render.resolution_x=1024;s.render.resolution_y=576;s.render.use_persistent_data=True;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=91
def film(name,start,end,target,last,lens):
 blades=[a for a in s.objects if a.name.startswith('blade')]
 for i in range(42):
  t=i/41;o.location=Vector(start).lerp(Vector(end),t);aim(o,Vector(target).lerp(Vector(last),t));o.data.lens=lens
  for ob in blades:ob.rotation_euler.z=-t*1.75
  s.render.filepath=os.path.abspath('frames/'+name+'%03d.jpg'%i);b.ops.render.render(write_still=True)
film('heat',(6,-9,10),(2,-7,7),(0,0,1.6),(-.2,-.4,1.7),54)
film('water',(2.7,-4.4,4.15),(-1.9,-4.6,3.6),(-.25,-.6,2.23),(-.47,-.6,2.49),65)
exec(open('extra.py').read().split('write_still=True)')[1])
film('air',(3,-4,9),(-1,-2,10),(1.3,1,.3),(0,0,.3),58)
