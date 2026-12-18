import {
  WebGLRenderer, PerspectiveCamera, Scene, Mesh, MeshPhongMaterial,
  DirectionalLight, HemisphereLight, DoubleSide, Group, PointLight,
  BufferGeometry, Float32BufferAttribute, BoxGeometry, SphereGeometry
} from "three";

// Loft each section of the trim around the window. Separate profiles keep
// the polished reveals sharp where they meet the rounded upholstery.
function surround(profile: [number, number][]) {
  const vertices: number[] = [], indices: number[] = [];
  const count = 112;
  const curve = (v: number) => Math.sign(v) * Math.abs(v) ** .73;
  profile.forEach(([radius, depth], row) => {
    for (let i=0; i<count; i++) {
      const a = i * Math.PI * 2 / count;
      vertices.push(.74 * radius * curve(Math.cos(a)), radius * curve(Math.sin(a)), depth);
      if (!row) continue;
      const j = row * count + i;
      const next = row * count + (i+1) % count;
      indices.push(j-count,next-count,j, next-count,next,j);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeCabin(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene = new Scene();
  const camera = new PerspectiveCamera(44,1,.018,55);
  const frame = new Group(), shade = new Group();
  scene.add(frame);
  frame.add(shade);

  function part(parent: Group, geometry: BufferGeometry, color: number, metal=false) {
    const material = new MeshPhongMaterial({
      color, specular:metal ? 0xffebc8 : 0x212632, shininess:metal ? 72 : 17, side:DoubleSide
    });
    const mesh = new Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  }
  function rim(profile: [number,number][], color: number, metal=false) {
    part(frame,surround(profile),color,metal);
  }
  rim([[24,-2],[4,-.2],[2,.01],[1.48,.035],[1.40,.028],[1.36,.01],[1.33,-.04],[1.30,-.085]],0x19354b);
  rim([[1.31,-.09],[1.305,-.01],[1.29,.005],[1.27,-.02]],0x081421);
  rim([[1.29,-.023],[1.277,.01],[1.26,.022],[1.24,.023],[1.22,.004]],0xc3a16c,true);
  rim([[1.23,.004],[1.19,.014],[1.14,.006],[1.09,-.025],[1.044,-.108],[1.024,-.206],[1.02,-.245]],0xb6aa96);
  rim([[1.025,-.21],[1.014,-.217],[1,-.225],[.99,-.26]],0xe3d4b4,true);
  rim([[1,-.249],[.985,-.26],[.972,-.28],[.969,-.37]],0x182936);
  rim([[.98,-.36],[.96,-.375],[.95,-.424]],0x99846b,true);

  // A solid blind travels in the channel behind the front seal.
  part(shade,new BoxGeometry(1.67,2.26,.02),0x18344b).position.y=.06;
  part(shade,new BoxGeometry(1.66,.017,.02),0xc6a06a,true).position.y=-1.065;
  const pull = part(shade,new SphereGeometry(1,36,16),0xd1b486,true);
  pull.scale.set(.215,.035,.043);
  pull.position.set(0,-.85,.013);
  shade.position.z=-.328;

  const bounce = new HemisphereLight(0xfff0d4,0x81a7c2,1.08);
  const sun = new DirectionalLight(0xffe2b8,1.5);
  sun.position.set(3,4,3);
  const glow = new PointLight(0xffdeb2,1,4);
  const fill = new PointLight(0xcbe8ff,1.4,5);
  fill.position.set(-1,-.5,1.45);
  scene.add(bounce,sun,glow,fill);
  let distance = 4;
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(2100000/(w*h))));
    renderer.setSize(w,h,false);
    distance=Math.max(4.1,2.72/camera.aspect);
  }
  function render(dolly: number,lift: number) {
    shade.position.y=2.16*lift;
    camera.position.set(.055*(1-dolly),-.025*(1-dolly),distance*(1-dolly)-.5*dolly);
    frame.rotation.y=-.048*(1-dolly);
    glow.position.set(.4,-.87+1.45*lift,.14);
    glow.intensity=.08+lift*1.7;
    sun.intensity=.58+lift*1.35;
    renderer.render(scene,camera);
  }
  resize();
  return {
    render,resize,
    dispose() {
      frame.traverse(object=>{
        if (object instanceof Mesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      renderer.dispose();
    }
  };
}
