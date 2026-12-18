import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import kit
from kit import *

reset()
setup_render(1600, 1000, samples=96)
world(0.6, rot=1.2)
m = M()
parts = server("srv", (0, 0, 0.09), mats=m, units=4, gpus=8)
shadow_catcher()
studio_lights((0, 0, 0.1), scale=1.0, key=380)
camera((-0.95, -1.25, 0.75), (0.0, 0.02, 0.08), lens=55, dof=1.6, fstop=8)
render_still(os.path.join(OUT, "test_server.png"))
