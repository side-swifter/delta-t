exec(open('rig.py').read().split('s.render.filepath')[0])
import os
o.location=(2.7,-4.4,4.15);aim(o,(-.25,-.6,2.23));o.data.lens=65
s.render.filepath=os.path.abspath('liquid.png');b.ops.render.render(write_still=True)
for ob in list(s.objects):
 if ob.type=='MESH':b.data.objects.remove(ob,do_unlink=True)
box(0,0,-1,30,30,.3,black)
for i in range(88):box(-9+i*.2,0,-.5,.07,20,.5,al,.02)
b.ops.mesh.primitive_torus_add(major_radius=4,minor_radius=.15,major_segments=160,location=(0,0,.32));finish(black,0)
cyl(0,0,.22,1.27,.82,black,140,.1);cyl(0,0,.64,1.11,.06,ni,140,.025);cyl(0,0,.69,1.04,.08,black,140,.03)
for j in range(11):
 vs=[];fs=[]
 for l in range(33):
  u=l/32
  for k in range(15):
   v=k/14;r=1+u*2.83-.18*(2*v-1)**4*u**6;t=j*m.tau/11+.55*u*u+(.53-.13*u)*v
   vs.append((r*m.cos(t),r*m.sin(t),.08+v*.53+.15*m.sin(v*m.pi)))
   n=len(vs)-1
   if l*k:fs.append((n-16,n-1,n,n-15))
 me=b.data.meshes.new('blade');me.from_pydata(vs,[],fs);ob=b.data.objects.new('blade',me);s.collection.objects.link(ob);me.materials.append(mat((.09,.105,.125),.29,.72))
 for p in me.polygons:p.use_smooth=True
 ob.modifiers.new('thickness','SOLIDIFY').thickness=.068;f=ob.modifiers.new('edges','BEVEL');f.width=.025;f.segments=3
o.location=(3,-4,9);aim(o,(1.3,1,.3));o.data.lens=58
s.render.filepath=os.path.abspath('air.png');b.ops.render.render(write_still=True)
