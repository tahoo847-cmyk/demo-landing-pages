"""Close Workbench views of one balcony + window bay to understand the geometry."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset_scene()
ob = import_building()
sc = bpy.context.scene
sc.render.engine = "BLENDER_WORKBENCH"
sc.display.shading.light = "STUDIO"
sc.display.shading.show_cavity = True
mat = bpy.data.materials.new("orig"); mat.use_nodes = True
t = mat.node_tree.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(SRC, "texture_diffuse.png"))
mat.node_tree.links.new(t.outputs[0], mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
ob.data.materials.append(mat)
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam
out = os.path.join(WORK, "analysis")
sc.render.resolution_x, sc.render.resolution_y = 1200, 900

def shot(name, loc, target, color="SINGLE", ortho=None, lens=50):
    cam.location = Vector(loc)
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if ortho: cd.type = "ORTHO"; cd.ortho_scale = ortho
    else: cd.type = "PERSP"; cd.lens = lens
    sc.display.shading.color_type = color
    sc.render.filepath = os.path.join(out, name)
    bpy.ops.render.render(write_still=True)

# right balcony stack is around x=+4.6; levels ~ 4.8 m upward
shot("close_balcony_34_matcap.png", (12, -20, 12), (4.6, -8.5, 10.5))
shot("close_balcony_34_tex.png", (12, -20, 12), (4.6, -8.5, 10.5), color="TEXTURE")
shot("close_balcony_side_ortho.png", (30, -8, 11), (0, -8, 11), ortho=9)
shot("close_entrance_34_tex.png", (8, -22, 3), (0, -8, 2.5), color="TEXTURE", lens=35)
shot("close_roof_34_matcap.png", (-14, -24, 34), (0, -4, 24), lens=35)
print("DONE")
