"""KupMiRum / Blender 4.3. Render transparent parts for the in-game animation rig.
blender -b -t 7 -P art/studio.py -- 720 /tmp/kmr win wink ...
Camera faces -Z. Y is up. Coordinates are in the same 10 unit square on each layer.
"""
import bpy as b, sys, os, random
from math import *
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
size=int(args[0]);out=args[1]
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=6 if size<460 else 48
s.cycles.use_denoising=False
s.cycles.max_bounces=5
s.cycles.transparent_max_bounces=6
s.cycles.sample_clamp_indirect=3
s.render.film_transparent=True
s.render.image_settings.file_format='WEBP'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.quality=84
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.26,.38,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
def color(h):
 return tuple((int(h[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
def finish(o,m):
 if m:o.data.materials.append(m)
 for p in getattr(o.data,'polygons',[]):p.use_smooth=True
 return o
def mat(h,r=.31,m=0,coat=.18,emit=0):
 a=b.data.materials.new(h);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=color(h)
 p['Roughness'].default_value=r;p['Metallic'].default_value=m
 p['Coat Weight'].default_value=coat;p['Coat Roughness'].default_value=.19
 p['Emission Color'].default_value=color(h);p['Emission Strength'].default_value=emit
 return a
def ball(x,y,z,w,h=None,d=None,m=None,angle=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,location=(x,y,z))
 o=b.context.object;o.scale=(w,h or w,d or w);o.rotation_euler.z=radians(angle)
 return finish(o,m)
def mesh(v,f,m,sub=0):
 a=b.data.meshes.new('sculpt');a.from_pydata(v,[],f);a.update()
 o=b.data.objects.new('sculpt',a);s.collection.objects.link(o)
 if sub:
  q=o.modifiers.new('smooth','SUBSURF');q.render_levels=sub
 return finish(o,m)
def box(x,y,z,w,h,d,r,m,a=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object
 for p in o.data.vertices:
  p.co.x*=w;p.co.y*=h;p.co.z*=d
 o.rotation_euler.z=radians(a)
 t=o.modifiers.new('round','BEVEL');t.width=r;t.segments=9;t.harden_normals=True
 o.modifiers.new('normals','WEIGHTED_NORMAL')
 return finish(o,m)
def lathe(points,m,sub=1,n=72):
 v=[];f=[]
 for j,(y,r,*extra) in enumerate(points):
  x,z,k=(extra+[0,0,1][len(extra):])
  for i in range(n):
   u=i*2*pi/n;v.append((x+r*cos(u),y,z+r*k*sin(u)))
   a=j*n+i;c=j*n+(i+1)%n
   if j:f.append((a-n,a,c,c-n))
 return mesh(v,f,m,sub)
def tube(P,r,m,loop=False):
 a=b.data.curves.new('line','CURVE');a.dimensions='3D';a.resolution_u=16
 a.bevel_depth=r;a.bevel_resolution=5;a.use_fill_caps=True
 u=a.splines.new('BEZIER');u.bezier_points.add(len(P)-1)
 for q,p in zip(u.bezier_points,P):
  q.co=p[:3];q.radius=p[3] if len(p)>3 else 1;q.handle_left_type='AUTO';q.handle_right_type='AUTO'
 u.use_cyclic_u=loop
 o=b.data.objects.new('pipe',a);s.collection.objects.link(o);return finish(o,m)
def rod(p,q,r,m):
 tube([p,q],r,m);ball(*p,r,m=m);ball(*q,r,m=m)
def ring(x,y,z,R,r,m,a=0):
 b.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=80,minor_segments=16,location=(x,y,z),rotation=(radians(a),0,0))
 return finish(b.context.object,m)
def mark():return set(s.objects)
def group(before,p=(0,0,0),angles=(0,0,0),offset=(0,0,0),scale=1):
 targets=set(s.objects)-before
 a=b.data.objects.new('pivot',None);s.collection.objects.link(a)
 for o in targets:
  if not o.parent:o.parent=a;o.location-=Vector(p)
 a.location=Vector(offset)+Vector(p);a.rotation_euler=tuple(map(radians,angles));a.scale=(scale,)*3
 return a
def light(pos,col,E,w,h):
 b.ops.object.light_add(type='AREA',location=pos)
 l=b.context.object;l.data.shape='RECTANGLE';l.data.size=w;l.data.size_y=h;l.data.energy=E
 l.data.color=color(col)[:3];l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
def studio():
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
 b.ops.object.camera_add(location=(0,0,34));s.camera=b.context.object
 s.camera.data.type='ORTHO';s.camera.data.ortho_scale=10
 light((-6,8,9),'fff2df',1550,6,5)
 light((7,3,6),'c5daff',760,3,7)
 light((4,5,-4),'91e4ff',2400,4,5)
 light((-6,-3,-3),'ff886a',1400,3,6)
 light((0,-7,7),'ffa482',270,6,3)
 random.seed(72)
ink=mat('211631',.39,0,.03);black=mat('110d20',.21,.05,.22);mouth=mat('3a0c29',.55,0,0)
pearl=mat('fff6e6',.33,0,.06);glow=mat('fffffa',.2,0,.1,1.3)
gold=mat('ffae12',.22,.63,.3);honey=mat('ff9d04',.35,.24);vanilla=mat('ffe895',.27,.18)
ruby=mat('f60b27',.22,.16,.35);berry=mat('cf003c',.31);coral=mat('ff4352',.27)
pink=mat('ff568d',.29);melon=mat('ff8057',.36);blush=mat('ff516d',.43,0,.04)
purple=mat('7232db',.35);lilac=mat('b069ff',.27);violet=mat('43148c',.32)
aqua=mat('39edc0',.26,.24);blue=mat('167ee9',.28,.13)
shell=mat('313246',.33,.16);slate=mat('19192a',.43,.17,.12)
def eye(x,y,z,r,dx=0,dy=0):
 ball(x,y,z,r,r*1.14,r*.76,pearl)
 X=x+dx*r;Y=y+dy*r;Z=z+.59*r
 ball(X,Y,Z,.69*r,.782*r,r*.37,ink)
 ball(X,Y+.04*r,Z+.083*r,.627*r,.71*r,.34*r,black)
 ball(X-.208*r,Y+.33*r,Z+.425*r,r*.162,m=glow)
 ball(X+.21*r,Y+.05*r,Z+.44*r,r*.073,m=glow)
def closed(x,y,z,r,smile=1,col=pearl):
 tube([(x-r*.72,y,z,.35),(x,y+.32*r*smile,z),(x+r*.72,y,z,.35)],r*.16,col)
def crown():
 b4=mark();n=128;v=[];f=[]
 for i in range(n):
  a=2*pi*i/n;h=(.5+.5*cos(a*6-3*pi))**2
  for r,y in [(1.13,0),(1.2,.09),(1.26,.51),(1.52,.68+.89*h),(1.35,.68+.89*h),(1.05,.48),(1.02,0)]:
   v.append((r*cos(a),y,r*sin(a)))
  for j in range(7):
   k=i*7;l=(i+1)%n*7;f.append((k+j,l+j,l+(j+1)%7,k+(j+1)%7))
 mesh(v,f,gold,2);ring(0,.1,0,1.18,.108,honey,90)
 for i in range(6):
  a=pi*.5+i*pi/3;ball(cos(a)*1.44,1.51,sin(a)*1.44,.17,m=gold)
  ball(cos(a)*1.27,.56,sin(a)*1.27,.215,m=ruby if i%2==0 else aqua)
 group(b4,angles=(12,7,-13),offset=(.38,2.77,0),scale=.96)
def tile():
 box(0,0,0,4.92,6.12,1.7,.58,shell)
 ball(0,.35,.72,2.34,2.36,.27,slate)
def champ(k):
 before=mark();tile();crown()
 for i in [-1,1]:
  x=.86*i
  if k=='wink' and i<0:closed(x,.97,1.41,.84)
  else:eye(x,.96,1.13,.822,.29-i*.1,.04)
  tube([(x-.5,2.04,1.21,.3),(x,2.31,1.23),(x+.46,2.2,1.21,.3)],.11,honey)
  ball(i*1.51,-.39,1.04,.47,.23,.118,blush)
 ball(.1,-1.13,1.01,.92,.72,.24,mouth,6)
 ball(.02,-1.48,1.2,.57,.29,.12,coral,8)
 box(.19,-.74,1.225,1.3,.28,.18,.13,pearl,6)
 for i in [-1,1]:ball(i*.39,-.285,1.54,.5,.36,.53,melon)
 nose=lathe([(1,.04),(1.12,.52),(1.55,.61),(2.18,.47),(3.1,.36),(4.5,.25),(5.15,.17),(5.34,.04)],melon,2)
 nose.rotation_euler.x=pi/2;nose.rotation_euler.y=radians(18);nose.location.y=-.09
 group(before,angles=(3,39,7),offset=(-.92,-.65,0),scale=.96)
def render(k):
 studio()
 if k in ['win','wink']:champ(k)
 else:other(k)
 s.render.resolution_x=s.render.resolution_y=size
 s.render.filepath=os.path.join(out,k+'.webp');b.ops.render.render(write_still=True)
def spider(k):
 # The eight legs are articulated separately at playback.
 ball(0,1.1,-.38,3.18,3.18,2.38,violet)
 for i in [-1,1]:
  ball(1.47*i,3.46,.75,.48,.45,.27,lilac)
  ball(2.44*i,2.73,.63,.24,m=lilac)
 ball(0,-.7,0,3.55,3.12,2.5,purple)
 for i in [-1,1]:
  ball(i*2.39,1.27,1.4,.4,m=ink)
  ball(i*2.32,1.38,1.78,.09,m=glow)
  if k=='blink':closed(i*1.35,-.18,2.61,1.43)
  else:eye(i*1.35,-.18,2.18,1.45,-.17*i,-.12)
  ball(i*2.18,-1.98,1.89,.57,.27,.25,pink,10*i)
  o=lathe([(-3.23,.02,i*.39,2.08),(-2.63,.32,i*.68,2.31),(-2.19,.33,i*.74,2.27),(-2.14,.01,i*.74,2.21)],pearl,2)
 ball(0,-2.36,2.08,.96,.53,.23,ink)
 ball(0,-2.62,2.24,.45,.23,.13,coral)
def nightcap():
 p=mark()
 lathe([(-.18,1.69),(.2,1.79),(.96,1.5,-.3), (1.76,1.05,-1.2),(1.89,.61,-2.66),(1.51,.45,-3.18),(.77,.22,-3.62),(-.04,.018,-3.76)],blue,2)
 ring(0,0,0,1.75,.28,pearl,90)
 ball(-3.76,.01,0,.58,m=pearl)
 for j in range(7):
  x,y,z=[(-.65,.67,1.55),(.39,1.04,1.18),(-1.69,1.26,1),(-1.32,2.04,.89),(-2.5,1.95,.59),(.83,.51,1.23),(-3.11,1.33,.48)][j]
  ball(x,y,z,.139,m=vanilla)
 group(p,angles=(12,0,11),offset=(.35,2.85,.06))
def face(k):
 p=mark();tile()
 for i in [-1,1]:
  x=1.04*i
  ball(i*1.62,-.54,1,.46,.24,.14,blush,-10*i)
  if k=='sleep':closed(x,.66,1.21,.95,-1)
  elif k=='kiss':closed(x,.53,1.17,.92)
  elif k=='shut':closed(x,.61,1.26,1.1,-1)
  elif k=='lick':eye(x,.74,1.14,1.04,-.23*i,-.09 if i==1 else .27)
  else:eye(x,.63,1.18,1.05,(.34 if k=="right" else -.34)-i*.06,.097)
  if k in ['eyes','right','shut']:
   t=1 if (i==1)==(k=='right') else 0
   tube([(x-.77*i,1.79+.56*t,1.39,.42),(x,2.1+.44*t,1.39),(x+.65*i,2.06+.33*t,1.36,.42)],.143,honey)
 if k=='sleep':
  nightcap();ball(0,-1.04,1,.72,.95,.26,mouth)
  ball(0,-1.59,1.16,.52,.33,.13,pink)
  group(p,angles=(1,12,-7),offset=(.05,-.76,0),scale=.81)
 elif k=='kiss':
  ball(.16,-1.08,1.13,1.11,.48,.63,berry)
  for i in [-1,1]:ball(.16+i*.47,-.61,1.23,.7,.41,.61,ruby,-i*14)
  ball(.16,-.945,1.68,.37,.22,.21,mouth)
  group(p,angles=(3,24,10),offset=(-.44,-.26,0),scale=1.27)
 elif k=='lick':
  ball(0,-1.04,1,1.53,1.06,.37,mouth)
  box(0,-.35,1.3,1.91,.37,.4,.18,pearl)
  ball(0,-1.44,1.32,1.09,.6,.23,coral)
  group(p,angles=(-4,0,0),scale=1.43)
 else:
  tube([(-.48,-1.13,1.11,.4),(.07,-1.04,1.13),(.36,-1.15,1.11,.5)],.102,pearl)
  group(p,angles=(0,-6,0),scale=1.46)
def heart():
 v=[];f=[];N=96
 for j in range(33):
  a=-pi/2+pi*j/32
  for i in range(N):
   t=2*pi*i/N
   x=16*sin(t)**3;y=13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2.5
   r=.26*cos(a)
   v.append((x*r,y*r,2.28*sin(a)*(1-.18*cos(t)**4)))
   if j:
    l=j*N+i;h=j*N+(i+1)%N
    f.append((h-N,l-N,l,h))
 mesh(v,f,ruby,2)
def happyClock():
 p=mark()
 for i in [-1,1]:
  rod((1.58*i,-2.41,0),(2.28*i,-3.92,0),.32,gold)
  rod((i*1.39,1.83,0),(i*2.98,3.89,0),.19,gold)
  a=mark()
  lathe([(-.28,.001),(-.26,1.63),(-.23,1.73),(.08,1.69),(.99,1.25),(1.33,.69),(1.4,.001)],ruby,2)
  ring(0,-.21,0,1.64,.1,honey,90)
  ball(0,1.37,0,.23,m=gold)
  group(a,angles=(4,0,-38*i),offset=(2.18*i,2.89,0))
 rod((0,2.9,0),(0,3.74,0),.18,gold)
 box(0,3.81,0,1.06,.47,.7,.2,honey)
 ball(0,-.44,0,3.5,3.5,1.32,ruby)
 ring(0,-.44,.63,3.07,.42,ruby)
 ring(0,-.44,1.09,2.79,.15,gold)
 ball(0,-.44,1.14,2.74,2.74,.36,vanilla)
 for n in range(12):
  u=pi*n/6;x=sin(u);y=cos(u)
  rod((x*(2 if n%3==0 else 2.26),y*(2 if n%3==0 else 2.26)-.44,1.42),(x*2.41,y*2.41-.44,1.42),.11 if n%3==0 else .09,ink)
 rod((0,-.44,1.57),(-1.21,.32,1.57),.22,ink)
 rod((0,-.44,1.61),(1.5,.75,1.61),.155,ink)
 ball(0,-.44,1.77,.36,m=ruby)
 group(p,scale=.99)
def other(k):
 if k in ['web','blink']:spider(k)
 if k in ['sleep','kiss','eyes','right','shut','lick']:face(k)
 if k=='heart':heart()
 if k=='clock':happyClock()
 if k in ['tomato','splat']:tomato(k)
 if k in ['clap','poke']:glove(k)
 if k=='rum':glass()
 if k=='gas':gas()
 if k=='tongue':tongue()
 if k=='leg':
  tube([(-4.3,1,0,1.42),(-1.7,1.41,.2,1.2),(1.83,1.75,.3,.86),(2.98,1.25,0,.92),(3.86,-.57,.14,.83),(4.13,-2.61,.71,.56)],.575,violet)
  ball(1.96,1.67,.35,.65,.59,.63,purple)
  ball(4.12,-2.55,.61,.52,.71,.55,lilac,-8)

 if k=='star':
  for j in range(2):
   w=mark()
   lathe([(-4.65,.01),(-1.9,.39),(-.8,1.29),(0,1.6),(.8,1.29),(1.9,.39),(4.65,.01)],gold,2)
   group(w,angles=(0,0,j*90))
def tomato(k):
 green=mat('64c624',.38)
 sun=mat('fe3510',.29,0,.33)
 if k=='tomato':
  ball(0,-.55,0,3.98,3.5,3.67,sun)
  for i in range(7):
   p=mark()
   lathe([(-.35,.03),(-.31,.49),(.17,.61),(.67,.46,.39),(1.07,.26,1.31),(1.12,.02,2.4)],green,2).rotation_euler.y=2*pi*i/7
   group(p,offset=(0,2.09,2.22),angles=(45,0,0))
  tube([(0,2.53,2.61),(-.19,3.26,2.86),(.59,4.27,2.4,.58)],.36,green)
 else:
  # Undulating sheet of tomato pulp, radial splines and exposed seeds.
  v=[];f=[];n=240
  for i in range(n):
   a=2*pi*i/n;t=sin(9*a+.83*sin(5*a))
   r=2.76+.4*cos(5*a)+1.4*max(t,0)**5+.18*sin(16*a)
   for j,(mul,z) in enumerate([(.01,.26),(.44,.49),(.8,.19),(.94,.28),(1,.19),(1,.03),(.9,-.08),(.01,-.02)]):
    v.append((cos(a)*r*mul,sin(a)*r*mul,z+.1*sin(a*12)))
    if j:
     l=i*8+j;h=((i+1)%n)*8+j;f.append((l-1,l,h,h-1))
  mesh(v,f,sun,2)
  for i in range(30):
   a=i*2.39;r=random.uniform(.38,2.83)
   seed=i%3==0;w=random.uniform(.12,.22) if seed else random.uniform(.13,.41)
   ball(r*cos(a),r*sin(a),.38,w,w*(.58 if seed else 1.31),w*.88,vanilla if seed else ruby if i%2 else coral,degrees(a))
def glove(k):
 p=mark()
 ball(-.22,-.72,.05,2.18,2.25,1.06,pearl,-7)
 if k=='poke':
  rod((-1.4,.02,0),(-1.46,4.06,0),.78,pearl)
  for i in range(3):
   x=-.35+i*1.1
   rod((x,.34-i*.3,.26),(x-.03,.88-i*.29,1.04),.702-.034*i,pearl)
  rod((1.33,-1,.8),(-.28,-.73,1.59),.795,pearl)
 else:
  for i in range(4):
   x=-1.87+i*1.093
   rod((x,-.27,.04),(x*1.21,[2.46,3.64,4.14,3.4][i],.31),.621,pearl)
  tube([(1.19,-1.89,.1),(2.09,-1.42,.47),(2.9,-.08,.56),(3.59,.48,.56,.81)],.829,pearl)
  ball(3.59,.48,.56,.676,m=pearl)
 box(0,-4.41,0,2.74,2.05,1.9,.75,purple)
 box(0,-3.08,.05,4.03,1.57,2.53,.73,aqua)
 ring(0,-3.04,1.32,.42,.095,gold)
 ball(0,-3.04,1.34,.38,.38,.18,honey)
 if k=='poke':group(p,angles=(0,-8,-90),offset=(.41,-.68,0),scale=.924)
 else:group(p,angles=(0,29,0),offset=(.11,.34,0),scale=.94)
def glass():
 crystal=mat('e4faff',.068,.06,.12);amber=mat('ff7400',.18,.19,.3,.38);ice=mat('ffdf98',.19,.07,.45,.12)
 for m,tr in [(crystal,1),(amber,.36),(ice,.55)]:m.node_tree.nodes.get('Principled BSDF').inputs['Transmission Weight'].default_value=tr
 p=mark()
 lathe([(-3.52,.001),(-3.52,2.86),(-3.48,3.05),(-3.22,3.11),(3.31,3.44),(3.5,3.41),(3.52,3.29),(3.47,3.23),(3.35,3.21),(-2.51,2.89),(-2.82,2.79),(-2.82,.001)],crystal,2)
 ring(0,3.44,0,3.333,.115,pearl,90)
 ring(0,-3.31,0,2.984,.106,crystal,90)
 lathe([(-2.78,.001),(-2.78,2.72),(-2.65,2.87),(.58,3.01),(.65,3.017),(.62,2.8),(.57,.001)],amber,2)
 ring(0,.59,0,2.964,.074,gold,90)
 for i,(x,y,z) in enumerate([(-1.11,.42,.17),(1.16,.19,-.15),(.18,-.34,1.57)]):
  a=box(x,y,z,1.92,1.92,1.91,.37,ice)
  a.rotation_euler=(.29-i*.37,.5+i*.63,-.43+i*.67)
 for i in range(26):
  x=random.uniform(-2.68,2.68);z=sqrt(2.94**2-x*x)
  ball(x,random.uniform(-2.39,.31),z,random.uniform(.035,.1),m=vanilla)
 group(p,angles=(18,0,0),scale=1.03)
 light((-6,1,1),'ffffff',500,1,11)
 light((1,-3,-7),'ff9900',1250,6,6)
def gas():
 lime=mat('b1ec24',.41,.03,.11,.08);mint=mat('53cf48',.42)
 for i in range(8):
  a=pi*i/4
  ball(cos(a)*2.8,sin(a)*2.19,0,random.uniform(1.16,1.97),m=lime if i%2 else mint)
 ball(0,0,.27,3.75,2.91,1.95,lime)
 ball(0,.49,1.94,2.26,1.98,.83,pearl)
 box(0,-.91,2.31,2.77,1.7,.67,.33,pearl)
 for i in [-1,1]:
  ball(i*.95,.48,2.72,.621,.759,.29,ink,-15*i)
  box(i*.38,-1.56,2.66,.15,.57,.17,.073,ink)
  ball(i*.138,-.54,2.695,.16,.29,.12,ink,25*-i)
 for x,y,r in [(3.12,3,.54),(-2.96,3,.26),(-4,-2.36,.41),(-3,-3.45,.27),(4,-2.07,.26)]:
  ball(x,y,0,r,m=lime)
def tongue():
 o=lathe([(-4.52,.1),(-4.44,2.11),(-3.97,2.47),(-1,2.84),(2.06,3.02),(3.81,2.19),(4.51,.97),(4.53,.01)],pink,2)
 o.rotation_euler.x=-.14
 tube([(0,-4.2,1.56,.05),(0,-2.4,2.99),(.03,.17,2.95),(0,2.24,2.54,.02)],.105,berry)
 tube([(-2,1.5,2.31,.14),(-1.67,2.53,2.03),(-.92,3.35,1.89,.1)],.168,pearl)
if __name__=='__main__':
 for k in args[2:]:render(k)
