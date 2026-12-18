"""Fast Workbench reference renders of the untouched imported copy (for zoning design)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset_scene()
ob = import_building()
sc = bpy.context.scene
sc.render.engine = "BLENDER_WORKBENCH"
sc.display.shading.light = "STUDIO"
sc.render.resolution_x, sc.render.resolution_y = 900, 1300
out = os.path.join(WORK, "analysis")

# material with original diffuse so Workbench texture mode works
mat = bpy.data.materials.new("orig")
mat.use_nodes = True
nt = mat.node_tree
t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(SRC, "texture_diffuse.png"))
nt.links.new(t.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
ob.data.materials.clear(); ob.data.materials.append(mat)

cam_d = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam

def shot(name, loc, rot, ortho=None, color="TEXTURE", res=(900, 1300)):
    sc.render.resolution_x, sc.render.resolution_y = res
    cam.location = loc; cam.rotation_euler = rot
    if ortho: cam_d.type = "ORTHO"; cam_d.ortho_scale = ortho
    else: cam_d.type = "PERSP"; cam_d.lens = 35
    sc.display.shading.color_type = color
    sc.render.filepath = os.path.join(out, name)
    bpy.ops.render.render(write_still=True)

import math
shot("ref_front_ortho_tex.png", (0, -60, 12.8), (math.radians(90), 0, 0), ortho=27)
shot("ref_front_ortho_matcap.png", (0, -60, 12.8), (math.radians(90), 0, 0), ortho=27, color="SINGLE")
shot("ref_side_ortho_matcap.png", (60, 0, 12.8), (math.radians(90), 0, math.radians(90)), ortho=27, color="SINGLE")
shot("ref_top_ortho_matcap.png", (0, 0, 80), (0, 0, 0), ortho=22, color="SINGLE", res=(900, 1000))
shot("ref_34_tex.png", (-22, -34, 6), (math.radians(84), 0, math.radians(-33)), res=(1200, 1300))
print("DONE")
