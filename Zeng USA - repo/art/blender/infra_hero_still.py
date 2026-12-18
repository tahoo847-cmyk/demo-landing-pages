"""Infrastructure hero: single still of the existing conceptual server model (paper background)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import hw
reset()
setup_render(1800, 1100, samples=96)
world(0.7, rot=1.2)
m = M()
hw.server("srv", (0, 0, 0.0885), m=m)
shadow_catcher()
studio_lights((0, 0, 0.1), scale=1.0, key=340)
camera((-1.0, -1.3, 0.62), (0.02, 0.03, 0.07), lens=52, dof=1.65, fstop=9)
render_still(os.path.join(OUT, "infra_hero.png"))
