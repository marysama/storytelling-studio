import bpy, math, os, random
from mathutils import Vector
random.seed(7)
ROOT=os.environ.get('ASMR_ROOT', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAMPLES=int(os.environ.get('SAMPLES','32')); RES_PCT=int(os.environ.get('RES_PCT','75')); FRAMES=int(os.environ.get('FRAMES','72'))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
for coll in (bpy.data.meshes,bpy.data.cameras,bpy.data.lights):
    pass
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=SAMPLES; scene.cycles.use_denoising=True
scene.cycles.device='CPU'; scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=0.02
scene.render.resolution_x=720; scene.render.resolution_y=1280
scene.render.resolution_percentage=RES_PCT
scene.view_settings.view_transform='AgX'; scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=0.15
world=bpy.data.worlds.new('W'); scene.world=world; world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(0.015,0.012,0.010,1)
world.node_tree.nodes['Background'].inputs[1].default_value=0.55

def mat(name,color,rough=0.6,metal=0.0,noise_scale=None,noise_amt=0.25):
    m=bpy.data.materials.new(name); m.use_nodes=True
    bs=m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if noise_scale:
        nt=m.node_tree.nodes.new('ShaderNodeTexNoise'); nt.inputs['Scale'].default_value=noise_scale
        nt.inputs['Detail'].default_value=6; nt.inputs['Roughness'].default_value=0.75
        ramp=m.node_tree.nodes.new('ShaderNodeValToRGB')
        c=[max(0,min(1,v*(1-noise_amt))) for v in color]; c2=[max(0,min(1,v*(1+noise_amt))) for v in color]
        ramp.color_ramp.elements[0].color=(*c,1); ramp.color_ramp.elements[1].color=(*c2,1)
        tc=m.node_tree.nodes.new('ShaderNodeTexCoord')
        m.node_tree.links.new(tc.outputs['Object'],nt.inputs['Vector'])
        m.node_tree.links.new(nt.outputs['Fac'],ramp.inputs['Fac'])
        m.node_tree.links.new(ramp.outputs['Color'],bs.inputs['Base Color'])
        bump=m.node_tree.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=0.18; bump.inputs['Distance'].default_value=0.002
        m.node_tree.links.new(nt.outputs['Fac'],bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return m

WOOD=mat('wood',(0.23,0.13,0.065),0.72,0,3.0,0.45)
DARKWOOD=mat('darkwood',(0.10,0.06,0.035),0.8,0,4.0,0.4)
WALL=mat('wall',(0.075,0.065,0.055),0.92,0,8.0,0.3)
PEG=mat('pegboard',(0.16,0.11,0.07),0.85,0,14.0,0.3)
BLACK=mat('blackplastic',(0.012,0.012,0.014),0.42,0.05,40.0,0.35)
RUBBER=mat('rubber',(0.008,0.008,0.009),0.94,0,60.0,0.3)
METAL=mat('metal',(0.45,0.47,0.50),0.32,0.95,25.0,0.2)
DARKMETAL=mat('darkmetal',(0.10,0.11,0.12),0.38,0.9,25.0,0.25)
BLUE=mat('anodized',(0.01,0.10,0.45),0.28,0.85,20.0,0.2)
RED=mat('red',(0.35,0.015,0.01),0.45,0.1,30.0,0.25)
CARDBOARD=mat('cardboard',(0.30,0.20,0.11),0.9,0,18.0,0.3)
PAPER=mat('paper',(0.62,0.60,0.55),0.9,0,30.0,0.15)

def assign(o,m):
    if o.data and hasattr(o.data,'materials'): o.data.materials.append(m)
    return o
def box(name,loc,scale,material,rot=(0,0,0),bevel=0.004):
    bpy.ops.mesh.primitive_cube_add(location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel>0:
        mod=o.modifiers.new('bev','BEVEL'); mod.width=min(bevel,min(scale)*0.45); mod.segments=3
        bpy.ops.object.shade_smooth()
    return assign(o,material)
def cyl(name,loc,radius,depth,material,rot=(0,0,0),verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=radius,depth=depth,location=loc,rotation=rot)
    o=bpy.context.object; o.name=name; bpy.ops.object.shade_smooth(); return assign(o,material)
def sphere(name,loc,scale,material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=scale; bpy.ops.object.shade_smooth(); return assign(o,material)
def tube(name,p1,p2,r,material):
    p1,p2=Vector(p1),Vector(p2); d=p2-p1
    o=cyl(name,(p1+p2)/2,r,d.length,material)
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference(d.normalized())
    return o
def torus(name,loc,major,minor,material,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=48,minor_segments=20,location=loc,rotation=rot)
    o=bpy.context.object; o.name=name; bpy.ops.object.shade_smooth(); return assign(o,material)

# --- room / workshop ---
box('table',(0,0,-0.035),(2.4,1.5,0.07),WOOD,bevel=0.008)
# wood plank grooves
for i in range(-4,5): box(f'groove{i}',(i*0.24,0,0.0012),(0.004,1.5,0.002),DARKWOOD,bevel=0)
box('backwall',(0,0.78,0.75),(2.6,0.06,1.9),WALL,bevel=0)
box('pegboard',(-0.28,0.70,0.78),(1.35,0.035,1.05),PEG,bevel=0.006)
# peg holes (dark dots, instanced-ish small cylinders)
for ix in range(18):
    for iz in range(13):
        cyl('peghole',(-0.88+ix*0.07,0.679,0.34+iz*0.072),0.0055,0.006,BLACK,rot=(math.pi/2,0,0),verts=10)
# tools hanging (silhouettes, will be DOF-blurred)
for i,x in enumerate([-0.78,-0.62,-0.46,-0.30,-0.14,0.02]):
    tube(f'tool{i}',(x,0.665,0.98),(x+random.uniform(-.02,.02),0.665,0.68),0.011,METAL if i%2 else DARKMETAL)
    box(f'toolhead{i}',(x,0.665,1.02),(0.045,0.02,0.09),RED if i%3==0 else BLACK)
# shelf + jars right background
box('shelf',(0.62,0.66,1.02),(0.75,0.22,0.035),DARKWOOD)
for i in range(5):
    cyl(f'jar{i}',(0.36+i*0.14,0.66,1.13),0.045,0.17,BLACK if i%2 else DARKMETAL)
    cyl(f'jarlid{i}',(0.36+i*0.14,0.66,1.225),0.047,0.022,BLUE if i%2 else RED)

# --- desk lamp (warm key, right) ---
cyl('lampbase',(0.62,0.28,0.018),0.085,0.035,DARKMETAL)
tube('lamparm1',(0.62,0.28,0.03),(0.70,0.22,0.52),0.013,DARKMETAL)
tube('lamparm2',(0.70,0.22,0.52),(0.50,0.05,0.78),0.012,DARKMETAL)
bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=0.115,radius2=0.045,depth=0.15,location=(0.47,0.03,0.80),rotation=(0.9,0.25,0))
shade=bpy.context.object; shade.name='lampshade'; assign(shade,DARKMETAL); bpy.ops.object.shade_smooth()
bulb=sphere('bulb',(0.455,-0.015,0.755),(0.055,0.055,0.055),mat('bulbmat',(1,0.75,0.45),0.3))
bs=bulb.data.materials[0].node_tree.nodes['Principled BSDF']
bs.inputs['Emission Color'].default_value=(1,0.62,0.30,1); bs.inputs['Emission Strength'].default_value=14

# --- RC box (hero) ---
boxloc=Vector((-0.10,0.16,0.205)); boxdim=(0.66,0.25,0.41)
hero=box('rcbox',boxloc,boxdim,CARDBOARD,rot=(0,0,math.radians(7)),bevel=0.006)
# label plane on front face (slightly proud), same yaw
yaw=math.radians(7)
front=boxloc+Vector((math.sin(yaw)*0.128,-math.cos(yaw)*0.128,0))
bpy.ops.mesh.primitive_plane_add(size=1,location=front,rotation=(math.pi/2,0,yaw))
lab=bpy.context.object; lab.name='boxlabel'; lab.dimensions=(0.635,0.385,0)
lm=bpy.data.materials.new('label'); lm.use_nodes=True
lbs=lm.node_tree.nodes['Principled BSDF']; lbs.inputs['Roughness'].default_value=0.38
tex=lm.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(os.path.join(ROOT,'assets/rc-box-label.png'))
lm.node_tree.links.new(tex.outputs['Color'],lbs.inputs['Base Color'])
assign(lab,lm)
# box top tape seam + side print strip
box('tape',boxloc+Vector((0,0,0.207)),(0.66,0.055,0.004),mat('tape',(0.45,0.38,0.28),0.35),rot=(0,0,yaw),bevel=0.001)

# --- RC buggy in front-right of box ---
def wheel(cx,cy,cz,r,w):
    torus('tire',(cx,cy,cz),r-w/2.6,w/2.6,RUBBER,rot=(0,math.pi/2,0))
    cyl('rim',(cx,cy,cz),r*0.52,w*0.9,DARKMETAL,rot=(0,math.pi/2,0))
    cyl('hub',(cx,cy,cz),r*0.16,w*1.05,METAL,rot=(0,math.pi/2,0))
    for k in range(14):  # tread knobs
        a=k/14*2*math.pi
        box('knob',(cx,cy+math.cos(a)*r,cz+math.sin(a)*r),(w*0.92,0.018,0.016),RUBBER,rot=(a,0,0),bevel=0.003)
    for k in range(5):
        a=k/5*2*math.pi
        tube('spoke',(cx,cy,cz),(cx,cy+math.cos(a)*r*0.48,cz+math.sin(a)*r*0.48),0.006,METAL)
BX,BY=0.16,-0.16
# chassis plate + body shell
box('chassis',(BX,BY,0.105),(0.30,0.46,0.022),BLACK,rot=(0,0,math.radians(-14)),bevel=0.008)
box('bodyshell',(BX-0.01,BY+0.02,0.155),(0.20,0.34,0.075),mat('shell',(0.015,0.03,0.07),0.25,0.25,20,0.3),rot=(0,0,math.radians(-14)),bevel=0.03)
box('nose',(BX+0.055,BY-0.20,0.115),(0.16,0.14,0.045),BLACK,rot=(math.radians(8),0,math.radians(-14)),bevel=0.018)
# roll cage tubes
cage=[((BX-0.09,BY+0.13,0.17),(BX-0.07,BY-0.02,0.27)),((BX+0.09,BY+0.13,0.17),(BX+0.07,BY-0.02,0.27)),
      ((BX-0.07,BY-0.02,0.27),(BX+0.07,BY-0.02,0.27)),((BX-0.07,BY-0.02,0.27),(BX-0.10,BY-0.16,0.16)),
      ((BX+0.07,BY-0.02,0.27),(BX+0.10,BY-0.16,0.16)),((BX-0.09,BY+0.13,0.17),(BX+0.09,BY+0.13,0.17))]
for a,b in cage: tube('cage',a,b,0.009,DARKMETAL)
# rear wing
box('wing',(BX-0.035,BY+0.245,0.255),(0.34,0.11,0.014),BLACK,rot=(math.radians(-16),0,math.radians(-14)),bevel=0.005)
tube('wingmount',(BX,BY+0.17,0.16),(BX-0.02,BY+0.23,0.24),0.010,DARKMETAL)
# shocks (blue coilovers) + arms
for sx,sy in [(-0.13,-0.15),(0.13,-0.15),(-0.13,0.15),(0.13,0.15)]:
    tube('shock',(BX+sx*0.55,BY+sy,0.19),(BX+sx,BY+sy,0.085),0.014,BLUE)
    tube('shockrod',(BX+sx*0.55,BY+sy,0.19),(BX+sx*0.8,BY+sy,0.12),0.006,METAL)
    tube('arm',(BX+sx*0.35,BY+sy,0.09),(BX+sx,BY+sy,0.075),0.009,BLACK)
wheel(BX-0.175,BY-0.16,0.078,0.078,0.062); wheel(BX+0.175,BY-0.16,0.078,0.078,0.062)
wheel(BX-0.185,BY+0.16,0.086,0.086,0.070); wheel(BX+0.185,BY+0.16,0.086,0.086,0.070)
# battery + motor detail
box('battery',(BX-0.02,BY+0.05,0.135),(0.09,0.16,0.04),mat('batt',(0.02,0.02,0.05),0.4),rot=(0,0,math.radians(-14)),bevel=0.008)
cyl('motor',(BX+0.07,BY+0.10,0.13),0.028,0.07,METAL,rot=(math.pi/2,0,0))

# --- tabletop props: screwdriver, screws, parts bag, manual ---
tube('driverhandle',(-0.42,-0.28,0.025),(-0.30,-0.20,0.025),0.020,RED)
tube('drivershaft',(-0.30,-0.20,0.022),(-0.13,-0.09,0.016),0.005,METAL)
for i in range(9):
    x,y=random.uniform(-0.48,-0.28),random.uniform(-0.12,0.02)
    cyl('screw',(x,y,0.006),0.007,0.008,METAL,verts=14)
    tube('screwshaft',(x,y,0.004),(x+0.02,y+0.008,0.004),0.0028,METAL)
bagmat=mat('plastic',(0.75,0.80,0.85),0.12); bbs=bagmat.node_tree.nodes['Principled BSDF']
bbs.inputs['Alpha'].default_value=0.32; bbs.inputs['Transmission Weight'].default_value=0.65
bag=box('partsbag',(-0.44,0.10,0.028),(0.20,0.15,0.05),bagmat,rot=(0,0,0.4),bevel=0.02)
for i in range(4): cyl('bagpart',(-0.48+i*0.045,0.09+random.uniform(-.02,.02),0.02),0.016,0.03,BLACK if i%2 else BLUE)
box('manual',(0.47,-0.34,0.006),(0.24,0.32,0.010),PAPER,rot=(0,0,-0.35),bevel=0.002)
box('manualcover',(0.47,-0.34,0.013),(0.20,0.10,0.003),mat('cover',(0.02,0.05,0.10),0.5),rot=(0,0,-0.35),bevel=0.001)
# spare tire stack left
torus('spare1',(-0.56,-0.30,0.045),0.062,0.030,RUBBER)
torus('spare2',(-0.56,-0.30,0.115),0.062,0.030,RUBBER,rot=(0.06,0.04,0))


# --- procedural human hand gripping screwdriver (proof of hand realism limit) ---
SKIN=mat('skin',(0.55,0.36,0.26),0.55,0,60.0,0.18)
sbs=SKIN.node_tree.nodes['Principled BSDF']
for k,v in [('Subsurface Weight',0.55),('Subsurface Radius',(0.012,0.005,0.003)),('Specular IOR Level',0.35)]:
    if k in sbs.inputs: sbs.inputs[k].default_value=v
NAIL=mat('nail',(0.72,0.55,0.48),0.32,0,80.0,0.12)
hand_objs=[]
def finger(base,dirs,r=0.0115):
    pts=[Vector(base)]; 
    for d in dirs: pts.append(pts[-1]+Vector(d))
    for i in range(len(pts)-1):
        hand_objs.append(tube('finger',pts[i],pts[i+1],r*(1-i*0.14),SKIN))
        hand_objs.append(sphere('knuckle',pts[i+1],(r*2.05,r*2.05,r*2.05),SKIN))
    tip=pts[-1]; n=sphere('nail',tip+Vector((0,-0.004,0.006)),(r*1.25,r*0.55,r*1.7),NAIL); hand_objs.append(n)
    return pts
# screwdriver vertical into chassis top, tip at buggy centre
SDX,SDY=BX-0.02,BY+0.02
sd_handle=cyl('sdhandle',(SDX,SDY,0.43),0.021,0.17,BLACK,verts=24)
sd_shaft=cyl('sdshaft',(SDX,SDY,0.265),0.0045,0.16,METAL,verts=16)
sd_objs=[sd_handle,sd_shaft]
for i in range(6):
    a=i/6*2*math.pi
    sd_objs.append(box('sdgrip',(SDX+math.cos(a)*0.021,SDY+math.sin(a)*0.021,0.43),(0.006,0.006,0.15),DARKMETAL,rot=(0,0,a),bevel=0.002))
# palm coming from top-right, fingers wrap handle
palm=sphere('palm',(SDX+0.075,SDY+0.045,0.52),(0.105,0.055,0.15),SKIN); palm.rotation_euler=(0.5,-0.35,-0.5); hand_objs.append(palm)
wrist=tube('wrist',(SDX+0.10,SDY+0.07,0.56),(SDX+0.24,SDY+0.16,0.78),0.034,SKIN); hand_objs.append(wrist)
for i,z in enumerate([0.485,0.452,0.419,0.386]):
    a0=math.radians(35+i*7)
    base=(SDX+math.cos(a0)*0.030,SDY+math.sin(a0)*0.030,z)
    dirs=[]
    for k in range(3):
        a=a0+(k+0.5)*1.05
        dirs.append((-math.sin(a)*0.030,math.cos(a)*0.030,-0.004))
    finger(base,dirs,0.0115-i*0.0007)
# thumb across front
finger((SDX+0.045,SDY-0.018,0.50),[(-0.035,-0.012,-0.018),(-0.030,0.004,-0.022),(-0.018,0.014,-0.016)],0.013)
# left hand holding chassis front-left: two fingers + thumb on chassis edge
finger((BX-0.20,BY-0.10,0.16),[(0.045,0.010,-0.030),(0.040,0.006,-0.028),(0.026,0.0,-0.018)],0.012)
finger((BX-0.205,BY-0.045,0.165),[(0.048,0.004,-0.032),(0.040,0.002,-0.026),(0.024,0.0,-0.016)],0.0115)
palm2=sphere('palm2',(BX-0.26,BY-0.07,0.20),(0.11,0.06,0.13),SKIN); palm2.rotation_euler=(0.4,0.5,0.7); hand_objs.append(palm2)
hand_objs.append(tube('wrist2',(BX-0.28,BY-0.07,0.22),(BX-0.46,BY-0.16,0.34),0.033,SKIN))
# parent hand+screwdriver to empty for turning animation
bpy.ops.object.empty_add(location=(SDX,SDY,0.30)); rig=bpy.context.object; rig.name='turn_rig'
for o in hand_objs[:0]+sd_objs: pass
# animate screwdriver spin + slight hand bob via rig only for sd (fingers static = honest limit)
for o in sd_objs:
    o.parent=rig; o.matrix_parent_inverse=rig.matrix_world.inverted()
scene.frame_start=1; scene.frame_end=FRAMES; scene.render.fps=24
for f,rz,dz in [(1,0,0),(18,2.2,-0.004),(36,4.4,-0.008),(54,6.6,-0.012),(72,8.8,-0.016)]:
    if f<=FRAMES:
        rig.rotation_euler=(0,0,rz); rig.location=(SDX,SDY,0.30+dz)
        rig.keyframe_insert('rotation_euler',frame=f); rig.keyframe_insert('location',frame=f)

# --- lights ---
def light(name,typ,loc,energy,color,rot=(0,0,0),size=1):
    ld=bpy.data.lights.new(name,typ); ld.energy=energy; ld.color=color
    if typ=='AREA': ld.shape='RECTANGLE'; ld.size=size; ld.size_y=size*0.6
    if typ=='POINT': ld.shadow_soft_size=0.06
    o=bpy.data.objects.new(name,ld); o.location=loc; o.rotation_euler=rot
    scene.collection.objects.link(o); return o
light('lampkey','POINT',(0.45,-0.02,0.74),14,(1,0.66,0.36))
light('softfill','AREA',(-0.9,-0.9,1.1),55,(0.65,0.75,1.0),rot=(math.radians(55),0,math.radians(-38)),size=1.2)
light('rim','AREA',(0.3,0.75,1.25),80,(1,0.8,0.55),rot=(math.radians(125),0,0),size=0.9)

# --- camera 9:16, shallow DOF like storyboard photo ---
cam=bpy.data.cameras.new('cam'); cam.lens=42
cam.dof.use_dof=True; cam.dof.focus_distance=0.95; cam.dof.aperture_fstop=2.4
co=bpy.data.objects.new('cam',cam); co.location=(0.42,-0.92,0.58)
scene.collection.objects.link(co); scene.camera=co
target=Vector((0.10,-0.10,0.24))
co.rotation_euler=(target-co.location).to_track_quat('-Z','Y').to_euler()

outdir=os.path.join(ROOT,'proof'); os.makedirs(outdir,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(outdir,'rc-proof.blend'))
if FRAMES<=1:
    scene.render.filepath=os.path.join(outdir,'rc-proof.png')
    bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath=os.path.join(outdir,'frames','f')
    scene.render.image_settings.file_format='PNG'
    bpy.ops.render.render(animation=True)
print('RENDER DONE',scene.render.filepath)
