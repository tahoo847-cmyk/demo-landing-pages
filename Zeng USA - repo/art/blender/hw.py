"""Detailed conceptual hardware (original procedural models)."""
import math, random
import bpy
from mathutils import Vector
from kit import box, cyl, tube, empty, ring_box, heatsink, M, mat_plain, mat_emit, srgb, _MATS, SIGNAL

U1 = 0.04445


def mat_die(name="die"):
    key = ("die", name)
    if key in _MATS:
        return _MATS[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N.get("Principled BSDF")
    b.inputs["Metallic"].default_value = 0.85
    b.inputs["Coat Weight"].default_value = 0.6
    b.inputs["Coat Roughness"].default_value = 0.04
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (420, 420, 420)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    br = N.new("ShaderNodeTexBrick")
    br.inputs["Mortar Size"].default_value = 0.04
    br.inputs["Brick Width"].default_value = 1.0
    br.inputs["Row Height"].default_value = 0.6
    br.offset = 0.0
    br.inputs["Color1"].default_value = (*srgb("#2b2f3a"), 1)
    br.inputs["Color2"].default_value = (*srgb("#3a3346"), 1)
    br.inputs["Mortar"].default_value = (*srgb("#8c8f96"), 1)
    L.new(mp.outputs["Vector"], br.inputs["Vector"])
    mp2 = N.new("ShaderNodeMapping")
    mp2.inputs["Scale"].default_value = (2600, 2600, 2600)
    L.new(tc.outputs["Object"], mp2.inputs["Vector"])
    br2 = N.new("ShaderNodeTexBrick")
    br2.inputs["Mortar Size"].default_value = 0.12
    br2.inputs["Color1"].default_value = (0, 0, 0, 1)
    br2.inputs["Color2"].default_value = (0.05, 0.05, 0.06, 1)
    br2.inputs["Mortar"].default_value = (0.35, 0.36, 0.4, 1)
    L.new(mp2.outputs["Vector"], br2.inputs["Vector"])
    mix = N.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "ADD"
    mix.inputs[0].default_value = 0.25
    L.new(br.outputs["Color"], mix.inputs[6])
    L.new(br2.outputs["Color"], mix.inputs[7])
    L.new(mix.outputs[2], b.inputs["Base Color"])
    rr = N.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value = 0.08
    rr.inputs["To Max"].default_value = 0.22
    L.new(br.outputs["Fac"], rr.inputs["Value"])
    L.new(rr.outputs["Result"], b.inputs["Roughness"])
    b.inputs["Thin Film Thickness"].default_value = 320
    b.inputs["Thin Film IOR"].default_value = 1.6
    _MATS[key] = m
    return m


def accel_module(name, loc=(0, 0, 0), parent=None, coll=None, m=None, rich=False):
    """Conceptual accelerator module (~84 × 104 mm): package, die, six HBM stacks, power stage."""
    m = m or M()
    die_m = mat_die()
    root = empty(name, loc, parent, coll)
    T = 0.0018
    box(name + "_pcb", (0.084, 0.104, T), (0, 0, 0), m["pcb"], bevel=0.0004, segments=2, coll=coll, parent=root)
    z = T / 2
    box(name + "_sub", (0.056, 0.056, 0.0014), (0, 0.012, z + 0.0007), m["substrate"], bevel=0.0003, coll=coll, parent=root)
    box(name + "_die", (0.029, 0.025, 0.0009), (0, 0.012, z + 0.0018), die_m, bevel=0.0002, coll=coll, parent=root)
    for i, (dx, dy) in enumerate([(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]):
        box(name + f"_hbm{i}", (0.0082, 0.0076, 0.0013), (dx * 0.0205, 0.012 + dy * 0.0088, z + 0.0019), m["silicon"], bevel=0.00025, coll=coll, parent=root)
    for s in (-1, 1):
        box(name + f"_stfx{s}", (0.06, 0.0022, 0.0022), (0, 0.012 + s * 0.0295, z + 0.0011), m["steel"], bevel=0.0003, coll=coll, parent=root)
        box(name + f"_stfy{s}", (0.0022, 0.057, 0.0022), (s * 0.0295, 0.012, z + 0.0011), m["steel"], bevel=0.0003, coll=coll, parent=root)
    rnd = random.Random(len(name) * 31 + sum(map(ord, name)))
    # power stage along the front edge
    for i in range(7):
        box(name + f"_ind{i}", (0.0072, 0.0072, 0.0042), (-0.033 + i * 0.011, -0.033, z + 0.0021), m["graphite"], bevel=0.0007, coll=coll, parent=root)
    for i in range(14 if rich else 6):
        cyl(name + f"_cap{i}", 0.0014, 0.0032, (-0.036 + (i % 7) * 0.012, -0.044 + (i // 7) * 0.0035, z + 0.0016), mat=m["alu"], verts=14, coll=coll, parent=root)
    if rich:
        for i in range(70):
            a = rnd.random() * math.tau
            r = 0.031 + rnd.random() * 0.006
            box(name + f"_smd{i}", (0.0012, 0.0006, 0.0005), (math.cos(a) * r, 0.012 + math.sin(a) * r, z + 0.00025), m["black"], coll=coll, parent=root)
        for i in range(24):
            box(name + f"_gold{i}", (0.0014, 0.005, 0.0002), (-0.034 + i * 0.003, 0.049, z + 0.0001), m["gold"], coll=coll, parent=root)
    return root


def cold_plate(name, loc, parent=None, coll=None, m=None):
    m = m or M()
    root = empty(name, loc, parent, coll)
    box(name + "_base", (0.064, 0.074, 0.006), (0, 0, 0.003), m["copper"], bevel=0.0012, coll=coll, parent=root)
    box(name + "_top", (0.058, 0.066, 0.009), (0, 0, 0.0105), m["alu"], bevel=0.0018, coll=coll, parent=root)
    box(name + "_inlay", (0.05, 0.0018, 0.0008), (0, -0.026, 0.0152), m["ti"], coll=coll, parent=root)
    for k, x in enumerate((-0.013, 0.013)):
        cyl(name + f"_port{k}", 0.0052, 0.01, (x, 0.02, 0.019), mat=m["steel"], verts=24, bevel=0.0006, coll=coll, parent=root)
    return root


def server(name, loc=(0, 0, 0), parent=None, coll=None, m=None, units=4, lid=True, detail=True, accent=None):
    """Conceptual 4U accelerated server (19-inch). Returns part roots: chassis, bezel, lid, fans, cpu,
    compute, cooling, power, network."""
    m = m or M()
    W, Dp, H = 0.44, 0.80, units * U1 - 0.001
    zf = -H / 2
    root = empty(name, loc, parent, coll)
    P = {"root": root}
    ch = P["chassis"] = empty(name + "_chassis", (0, 0, 0), root, coll)
    box(name + "_floor", (W, Dp, 0.0016), (0, 0, zf + 0.0008), m["graphite"], bevel=0.0005, coll=coll, parent=ch)
    for s in (-1, 1):
        box(name + f"_side{s}", (0.0016, Dp, H), (s * (W / 2 - 0.0008), 0, 0), m["graphite"], bevel=0.0005, coll=coll, parent=ch)
        box(name + f"_ear{s}", (0.022, 0.0045, H - 0.004), (s * (W / 2 + 0.011), -Dp / 2 + 0.0025, 0), m["ti"], bevel=0.0012, coll=coll, parent=ch)
        tube(name + f"_handle{s}", [(s * (W / 2 + 0.013), -Dp / 2 - 0.001, -H * 0.28), (s * (W / 2 + 0.013), -Dp / 2 - 0.028, -H * 0.28),
                                     (s * (W / 2 + 0.013), -Dp / 2 - 0.028, H * 0.28), (s * (W / 2 + 0.013), -Dp / 2 - 0.001, H * 0.28)],
             0.0042, m["chrome"], coll=coll, parent=ch, smooth_corners=0.009)
    box(name + "_rear", (W, 0.0016, H), (0, Dp / 2 - 0.0008, 0), m["perf_dark"], bevel=0.0005, coll=coll, parent=ch)
    box(name + "_midwall", (W - 0.004, 0.0014, H * 0.6), (0, -0.255, zf + H * 0.3), m["black"], coll=coll, parent=ch)
    if not detail:
        box(name + "_core", (W - 0.006, Dp - 0.01, H - 0.006), (0, 0, 0), m["black"], coll=coll, parent=ch)

    # Bezel
    bz = P["bezel"] = empty(name + "_bezel", (0, -Dp / 2, 0), root, coll)
    box(name + "_bz_plate", (W - 0.006, 0.005, H - 0.008), (0, -0.003, 0), m["perf"], bevel=0.0012, coll=coll, parent=bz)
    for sz in (1, -1):
        box(name + f"_bz_rail{sz}", (W - 0.002, 0.009, 0.0055), (0, -0.0045, sz * (H / 2 - 0.0028)), m["alu"], bevel=0.0018, coll=coll, parent=bz)
    for sx in (1, -1):
        box(name + f"_bz_post{sx}", (0.0055, 0.009, H - 0.002), (sx * (W / 2 - 0.004), -0.0045, 0), m["alu"], bevel=0.0018, coll=coll, parent=bz)
    box(name + "_bz_bar", (0.11, 0.003, 0.003), (-W / 2 + 0.075, -0.0095, H / 2 - 0.013), accent or m["emit"], bevel=0.0008, coll=coll, parent=bz)
    for i in range(3):
        box(name + f"_bz_led{i}", (0.0034, 0.003, 0.0034), (W / 2 - 0.03 - i * 0.008, -0.0095, H / 2 - 0.013), m["emit_white"] if i else m["emit"], bevel=0.0006, coll=coll, parent=bz)

    # Lid
    ld = P["lid"] = empty(name + "_lid", (0, 0, H / 2), root, coll)
    if lid:
        box(name + "_lid_plate", (W - 0.001, Dp, 0.0018), (0, 0, 0.0009), m["ti"], bevel=0.0005, coll=coll, parent=ld)
        for k, (yy, dd) in enumerate([(-0.17, 0.36), (0.22, 0.34)]):
            box(name + f"_lid_pan{k}", (W - 0.07, dd, 0.0012), (0, yy, 0.0022), m["alu_dark"], bevel=0.0012, coll=coll, parent=ld)
        box(name + "_lid_seam", (W - 0.002, 0.003, 0.0012), (0, 0.028, 0.0019), m["black"], coll=coll, parent=ld)
        box(name + "_lid_tab", (0.06, 0.012, 0.004), (0, -Dp / 2 + 0.02, 0.0028), m["paint_signal"], bevel=0.0015, coll=coll, parent=ld)
    if not detail:
        return P

    # Fan wall (front)
    fn = P["fans"] = empty(name + "_fans", (0, -0.29, 0), root, coll)
    fs = min(0.08, H - 0.02)
    box(name + "_fan_cage", (W - 0.006, 0.05, fs + 0.012), (0, 0, zf + fs / 2 + 0.008), m["black"], bevel=0.002, coll=coll, parent=fn).hide_render = True
    for i in range(5):
        x = -W / 2 + 0.05 + i * (W - 0.1) / 4
        f = empty(name + f"_fan{i}", (x, 0, zf + fs / 2 + 0.008), fn, coll)
        box(name + f"_fanhouse{i}", (fs, 0.046, fs), (0, 0, 0), m["black"], bevel=0.004, coll=coll, parent=f)
        ring_box(name + f"_fanring{i}", fs * 0.47, fs * 0.42, 0.003, (0, -0.0235, 0), (math.pi / 2, 0, 0), m["graphite"], coll=coll, parent=f)
        cyl(name + f"_fanhub{i}", fs * 0.15, 0.004, (0, -0.024, 0), (math.pi / 2, 0, 0), m["alu_dark"], verts=32, coll=coll, parent=f)
        for k in range(4):
            a = k * math.pi / 4
            box(name + f"_fangr{i}{k}", (fs * 0.92, 0.0016, 0.0016), (0, -0.0245, 0), m["graphite"], coll=coll, parent=f, rot=(0, a, 0))

    # CPU zone: two sockets with towers + memory
    cp = P["cpu"] = empty(name + "_cpu", (0, -0.17, 0), root, coll)
    box(name + "_mobo", (W - 0.012, 0.15, 0.0016), (0, 0, zf + 0.004), m["pcb"], bevel=0.0004, coll=coll, parent=cp)
    for k, x in enumerate((-0.1, 0.1)):
        heatsink(name + f"_cpuhs{k}", 0.084, 0.1, min(0.07, H - 0.06), (x, 0.0, zf + 0.006 + min(0.07, H - 0.06) / 2), m["alu"], fins=26, coll=coll, parent=cp)
        for d in range(8):
            for side in (-1, 1):
                box(name + f"_dimm{k}{d}{side}", (0.0036, 0.13, 0.03), (x + side * (0.05 + d * 0.0062), 0.0, zf + 0.02), m["graphite"] if d % 2 else m["black"], coll=coll, parent=cp)

    # Compute: baseboard with eight accelerator modules
    cm = P["compute"] = empty(name + "_compute", (0, 0.07, zf + 0.0055), root, coll)
    box(name + "_baseboard", (W - 0.02, 0.36, 0.0022), (0, 0, 0), m["pcb"], bevel=0.0005, coll=coll, parent=cm)
    mods = []
    for i in range(8):
        cx = -0.153 + (i % 4) * 0.102
        cy = -0.08 + (i // 4) * 0.16
        mods.append((cx, cy))
        accel_module(name + f"_acc{i}", (cx, cy, 0.0034), parent=cm, coll=coll, m=m)
    box(name + "_switchchip", (0.03, 0.03, 0.003), (0, 0.155, 0.0026), m["silicon"], bevel=0.0004, coll=coll, parent=cm)

    # Cooling: cold plates + hoses + manifolds
    co = P["cooling"] = empty(name + "_cooling", (0, 0.07, zf + 0.0055 + 0.0062), root, coll)
    man_y = 0.255
    for k, (x, mat) in enumerate(((-0.012, m["copper"]), (0.012, m["steel"]))):
        box(name + f"_manifold{k}", (0.38, 0.014, 0.014), (0, man_y + k * 0.018, 0.05), mat, bevel=0.0035, coll=coll, parent=co)
    for i, (cx, cy) in enumerate(mods):
        cold_plate(name + f"_cp{i}", (cx, cy + 0.012, 0), parent=co, coll=coll, m=m)
        for k, dx in enumerate((-0.013, 0.013)):
            tube(name + f"_hose{i}{k}", [(cx + dx, cy + 0.032, 0.022), (cx + dx, cy + 0.032, 0.04 + 0.006 * k),
                                         (cx + dx, man_y + k * 0.018, 0.04 + 0.006 * k), (cx + dx, man_y + k * 0.018, 0.05)],
                 0.0033, m["rubber"] if k else m["graphite"], coll=coll, parent=co, smooth_corners=0.01)
    for k, x in enumerate((-0.16, 0.16)):
        cyl(name + f"_qd{k}", 0.0085, 0.034, (x, 0.32, 0.05), (math.pi / 2, 0, 0), m["chrome"], verts=32, bevel=0.0012, coll=coll, parent=co)

    # Power: PSUs at the rear left + busbar
    pw = P["power"] = empty(name + "_power", (0, 0, 0), root, coll)
    for k, x in enumerate((-0.165, -0.09)):
        ph = min(0.04, H * 0.42)
        box(name + f"_psu{k}", (0.068, 0.18, ph), (x, 0.3, zf + ph / 2 + 0.003), m["alu_dark"], bevel=0.0025, coll=coll, parent=pw)
        box(name + f"_psugr{k}", (0.062, 0.003, ph - 0.006), (x, 0.391, zf + ph / 2 + 0.003), m["perf_dark"], coll=coll, parent=pw)
        box(name + f"_psuled{k}", (0.006, 0.002, 0.003), (x + 0.022, 0.393, zf + ph - 0.004), m["emit"], coll=coll, parent=pw)
    box(name + "_busbar", (0.012, 0.5, 0.005), (-W / 2 + 0.012, 0.08, zf + 0.012), m["copper"], bevel=0.0015, coll=coll, parent=pw)
    box(name + "_busbar2", (0.012, 0.5, 0.005), (-W / 2 + 0.028, 0.08, zf + 0.012), m["copper"], bevel=0.0015, coll=coll, parent=pw)

    # Network: NICs + OSFP cages at the rear right
    nw = P["network"] = empty(name + "_network", (0.12, 0.33, 0), root, coll)
    for k in range(2):
        z = zf + 0.03 + k * 0.034
        box(name + f"_nic{k}", (0.15, 0.1, 0.0016), (0, -0.02, z), m["pcb"], bevel=0.0004, coll=coll, parent=nw)
        box(name + f"_nichs{k}", (0.04, 0.04, 0.008), (-0.03, -0.03, z + 0.005), m["alu"], bevel=0.001, coll=coll, parent=nw)
        for p in range(4):
            x = -0.054 + p * 0.036
            box(name + f"_osfp{k}{p}", (0.022, 0.07, 0.012), (x, 0.045, z + 0.007), m["steel"], bevel=0.0015, coll=coll, parent=nw)
            box(name + f"_pull{k}{p}", (0.012, 0.02, 0.003), (x, 0.088, z + 0.007), m["plastic"], bevel=0.001, coll=coll, parent=nw)
    return P
