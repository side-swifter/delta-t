import bpy as b, math as m
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=5;s.cycles.use_denoising=False;s.cycles.max_bounces=4
s.render.resolution_x=1800;s.render.resolution_y=980;s.render.resolution_percentage=100
s.world=b.data.worlds.new('Studio');s.world.color=(.065,.08,.1)
def mat(c,r=.26,metal=1):
 a=b.data.materials.new('metal');a.use_nodes=True;d=a.node_tree.nodes.get('Principled BSDF').inputs;d['Base Color'].default_value=(*c,1);d['Metallic'].default_value=metal;d['Roughness'].default_value=r;return a
al=mat((.62,.68,.75));black=mat((.025,.032,.042),.33,.55);ni=mat((.4,.44,.47),.16);cu=mat((.79,.39,.21),.29)
def finish(a,w):
 o=b.context.object;o.data.materials.append(a)
 if w:
  f=o.modifiers.new('edge','BEVEL');f.width=w;f.segments=4;o.modifiers.new('norm','WEIGHTED_NORMAL')
 return o
def box(x,y,z,X,Y,Z,a,w=.035):
 b.ops.mesh.primitive_cube_add(location=(x,y,z));o=b.context.object;o.dimensions=(X,Y,Z);b.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(a,w)
def cyl(x,y,z,r,h,a,n=96,w=.013):
 b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(x,y,z));return finish(a,w)
box(0,0,-.45,25,25,.6,black)
for i in range(85):box(-9+i*.205,0,.55,.085,19,1.38,al,.018)
box(.7,0,1.32,5.5,5,.21,cu,.08)
box(.7,0,1.69,5.5,5,.57,al,.15)
for x in [-1.65,3.05]:
 for y in [-2.1,2.1]:
  cyl(x,y,1.98,.205,.016,black);cyl(x,y,2,.167,.059,ni);cyl(x,y,2.031,.09,.005,black,6,0)
for x,y in [(-.47,-.65),(1.87,.65)]:
 for z,r,h,a,n in [(2,.57,.1,black,96),(2.13,.55,.19,ni,6),(2.26,.45,.09,black,96),(2.53,.51,.48,ni,96),(2.83,.49,.13,al,96),(5,.345,4.3,black,96)]:cyl(x,y,z,r,h,a,n)
 for i in range(100):
  t=i*m.pi/50;cyl(x+.51*m.cos(t),y+.51*m.sin(t),2.53,.012,.4,al,8,0)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
for loc,power,size in [((-6,2,6),950,5),((4,5,5),1200,3),((3,-6,4),350,4)]:
 b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;o.data.energy=power;o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=1.3;aim(o,(0,0,1))
b.ops.object.camera_add(location=(6,-9,10));o=b.context.object;s.camera=o;aim(o,(0,0,1.6));o.data.lens=54
s.render.filepath='//plate.png';s.render.filepath=__import__("os").path.abspath("plate.png");b.ops.render.render(write_still=True)
