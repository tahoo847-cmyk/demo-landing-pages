import * as THREE from 'three';
import { CHAMBER as C, finZs, surfaces, ceilingRects } from './chamber.config.js';
import { NOISE, CAUSTICS, iridescentLineShader, particlesShader } from '../shaders/lib.js';

// Procedural "Sanctuary" chamber: zero models downloaded. Geometry comes from
// chamber.config.js, light from the five baked lightmaps (~23 KB in total).
// Draw calls: about 14 (surfaces, 1 instanced fin mesh, strips, emitters, particles).

const hw = C.width / 2, hl = C.length / 2, H = C.height;

function quad(origin, U, V, uv0 = [0, 0], uv1 = [1, 1], uvOf = null) {
  const p = (a, b) => [0, 1, 2].map(i => origin[i] + U[i] * a + V[i] * b);
  const pos = [...p(0, 0), ...p(1, 0), ...p(1, 1), ...p(0, 1)];
  const uv = uvOf ? [...uvOf(0, 0), ...uvOf(1, 0), ...uvOf(1, 1), ...uvOf(0, 1)]
    : [uv0[0], uv0[1], uv1[0], uv0[1], uv1[0], uv1[1], uv0[0], uv1[1]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}

// Obsidian floor: baked light × albedo + analytic mirror of the ceiling openings + faint caustics.
const floorShader = {
  uniforms: {
    uLight: { value: null }, uTime: { value: 0 }, uCaustics: { value: 0.12 },
    uAlbedo: { value: new THREE.Color(0x2a2a36) },
    uEmit: { value: new THREE.Color(1.0, 1.0, 1.08).multiplyScalar(3.2) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv; varying vec3 vW;
    void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D uLight; uniform float uTime, uCaustics; uniform vec3 uAlbedo, uEmit;
    varying vec2 vUv; varying vec3 vW;
    ${NOISE}${CAUSTICS}
    const float H=${H.toFixed(3)}, HW=${hw.toFixed(3)}, HL=${hl.toFixed(3)}, S=${(C.slotWidth / 2).toFixed(3)}, G=${C.perimeterGap.toFixed(3)}, SE=${C.slotEnd.toFixed(3)};
    const vec3 OC = vec3(0., 0., ${C.oculus.z.toFixed(3)}); const float OS=${(C.oculus.size / 2).toFixed(3)};
    float band(float x, float a, float b, float w){ return smoothstep(a-w, a+w, x) * (1.-smoothstep(b-w, b+w, x)); }
    void main(){
      vec3 light = texture2D(uLight, vUv).rgb;
      vec3 V = normalize(vW - cameraPosition);
      vec3 R = reflect(V, vec3(0.,1.,0.));
      float refl = 0.;
      if (R.y > 0.) {
        float t = (H - vW.y) / R.y; vec3 q = vW + R*t;
        float w = .012 + t*.018 + fbm(vW.xz*3.)*.02;            // polish: blur grows with distance
        float zin = band(q.z, -HL, HL, w);
        refl += band(abs(q.x), -1., S, w) * band(q.z, SE, HL, w);  // centre slot
        refl += band(abs(q.x), HW-G, HW, w) * zin * .8;        // perimeter gaps
        refl += band(abs(q.x), -1., OS, w) * band(q.z, OC.z-OS, OC.z+OS, w) * 1.3; // oculus
        float fres = .04 + .96*pow(1.-clamp(R.y,0.,1.), 5.);
        refl *= (.18 + fres) * (.85 + .15*vnoise(vW.xz*14.));
      }
      // caustic shimmer only inside the oculus light pool (abstract "light through water")
      float pool = 1.-smoothstep(OS*.6, OS*1.6, length(vW.xz-OC.xz));
      float ca = smoothstep(.15, 1., caustics(vW.xz*.7, uTime*.45)) * pool * uCaustics;
      vec3 col = uAlbedo * light * 2.2 + uEmit * refl + light * ca;
      gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// Monolith shading for fins/plinth: wall-wash gradient + floor AO. Instancing-aware.
const monolithShader = {
  uniforms: { uAlbedo: { value: new THREE.Color(0x3a3a48) }, uWash: { value: 1.0 } },
  vertexShader: /* glsl */ `
    varying vec3 vN; varying vec3 vW;
    void main(){
      mat4 m = modelMatrix;
      #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
      #endif
      vec4 w = m*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(m)*normal);
      gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uAlbedo; uniform float uWash; varying vec3 vN; varying vec3 vW;
    const float H=${H.toFixed(3)};
    void main(){
      float h = clamp(vW.y/H, 0., 1.);
      float ao = smoothstep(0., .55, vW.y) * .7 + .3;
      float side = abs(vN.z);                      // faces along the nave catch the wall-wash
      float front = abs(vN.x);                     // faces toward the centre catch the slot
      float wash = side * (.25 + 1.1*pow(h, 2.2)) * uWash;
      float slot = front * (.35 + .25*h);
      float top = max(vN.y, 0.) * 1.4;
      vec3 col = uAlbedo * (wash + slot + top + .08) * ao;
      gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/**
 * @param {object} o
 * @param {(name:string)=>string} o.lightmapUrl  resolves 'floor' → URL of the baked map
 * @param {THREE.TextureLoader} [o.loader]
 * @param {{mobile?:boolean}} [o.quality]
 */
export async function buildChamber({ lightmapUrl, loader = new THREE.TextureLoader(), quality = {} }) {
  const group = new THREE.Group();
  group.name = 'Sanctuary';
  const maps = Object.fromEntries(await Promise.all(surfaces().map(async s => {
    const t = await loader.loadAsync(lightmapUrl(s.name));
    t.colorSpace = THREE.SRGBColorSpace;
    return [s.name, t];
  })));
  const uniformsToTick = [];

  // --- baked surfaces ---
  for (const s of surfaces()) {
    if (s.name === 'ceiling') continue; // built from pieces below
    let mat;
    if (s.name === 'floor') {
      mat = new THREE.ShaderMaterial({ ...floorShader, uniforms: THREE.UniformsUtils.clone(floorShader.uniforms) });
      mat.uniforms.uLight.value = maps.floor;
      uniformsToTick.push(mat.uniforms);
    } else {
      mat = new THREE.MeshBasicMaterial({ color: 0x55556c, map: maps[s.name] });
    }
    group.add(new THREE.Mesh(quad(s.origin, s.U, s.V), mat));
  }

  // --- ceiling underside + roof top (same rectangles, openings left free) ---
  const ceilMat = new THREE.MeshBasicMaterial({ color: 0x55556c, map: maps.ceiling });
  const roofMat = new THREE.MeshBasicMaterial({ color: 0x0e0e16 });
  for (const [x0, z0, x1, z1] of ceilingRects()) {
    const uvOf = (a, b) => [((x0 + (x1 - x0) * a) + hw) / C.width, ((z0 + (z1 - z0) * b) + hl) / C.length];
    group.add(new THREE.Mesh(quad([x0, H, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], null, null, uvOf), ceilMat));
    group.add(new THREE.Mesh(quad([x0, H + 0.5, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1]), roofMat));
  }

  // --- fins: ONE instanced draw call ---
  const zs = finZs();
  const finGeo = new THREE.BoxGeometry(C.fins.depth, H, C.fins.thickness);
  const monoMat = new THREE.ShaderMaterial({ ...monolithShader, uniforms: THREE.UniformsUtils.clone(monolithShader.uniforms) });
  const fins = new THREE.InstancedMesh(finGeo, monoMat, zs.length * 2);
  const m4 = new THREE.Matrix4();
  zs.forEach((z, i) => {
    fins.setMatrixAt(i * 2, m4.makeTranslation(-hw + C.fins.depth / 2, H / 2, z));
    fins.setMatrixAt(i * 2 + 1, m4.makeTranslation(hw - C.fins.depth / 2, H / 2, z));
  });
  group.add(fins);

  // --- plinth + frame backing ---
  const p = C.plinth, f = C.frame;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, p.d), monoMat);
  plinth.position.set(0, p.h / 2, p.z);
  group.add(plinth);
  const backing = new THREE.Mesh(new THREE.BoxGeometry(f.w + 0.12, f.h + 0.12, f.d), new THREE.MeshBasicMaterial({ color: 0x050508 }));
  backing.position.set(0, f.y, f.z);
  group.add(backing);

  // --- iridescent silver lines: floor seams + frame edge (one shader) ---
  const lineMat = new THREE.ShaderMaterial({ ...iridescentLineShader, uniforms: THREE.UniformsUtils.clone(iridescentLineShader.uniforms) });
  uniformsToTick.push(lineMat.uniforms);
  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, C.seamStrip.height, C.length), lineMat);
    strip.position.set(side * (hw - 0.012), 0.008, 0);
    group.add(strip);
  }
  const edge = 0.008, fw = f.w + 0.12, fh = f.h + 0.12;
  for (const [w, h, x, y] of [[fw, edge, 0, fh / 2], [fw, edge, 0, -fh / 2], [edge, fh, fw / 2, 0], [edge, fh, -fw / 2, 0]]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.01), lineMat);
    e.position.set(x, f.y + y, f.z + f.d / 2 + 0.006);
    group.add(e);
  }

  // --- light emitters inside the ceiling openings (fade as the camera passes through) ---
  const emitMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1.05).multiplyScalar(4), side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const s = C.slotWidth, g = C.perimeterGap, o = C.oculus;
  const emitters = [
    [s, hl - C.slotEnd, 0, (hl + C.slotEnd) / 2], [g, C.length, -hw + g / 2, 0], [g, C.length, hw - g / 2, 0], [o.size, o.size, 0, o.z],
  ];
  for (const [w, l, x, z] of emitters) {
    const e = new THREE.Mesh(new THREE.PlaneGeometry(w, l), emitMat);
    e.rotation.x = -Math.PI / 2;
    e.position.set(x, H + 0.25, z);
    group.add(e);
  }

  // --- drifting motes: one draw call ---
  const N = quality.mobile ? 500 : 1400;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * (C.width - 2.4);
    pos[i * 3 + 1] = Math.random() * H;
    pos[i * 3 + 2] = (Math.random() - 0.5) * C.length;
    seed[i] = Math.random();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pm = new THREE.ShaderMaterial({ ...particlesShader, uniforms: THREE.UniformsUtils.clone(particlesShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  pm.uniforms.uBounds.value = new THREE.Vector3(C.width, H, C.length);
  pm.uniforms.uPixelRatio.value = Math.min(globalThis.devicePixelRatio || 1, 2);
  uniformsToTick.push(pm.uniforms);
  group.add(new THREE.Points(pg, pm));

  /** Anchor for the artwork plane (front face of the backing panel). */
  const artworkAnchor = new THREE.Vector3(0, f.y, f.z + f.d / 2 + 0.002);

  function update(time, camera) {
    for (const u of uniformsToTick) if (u.uTime) u.uTime.value = time;
    // pass "through the light": fade emitters when the camera is inside the opening
    const d = Math.abs(camera.position.y - (H + 0.25));
    emitMat.opacity = THREE.MathUtils.smoothstep(d, 0.15, 1.2);
  }

  return { group, update, artworkAnchor, frameBox: { w: f.w, h: f.h } };
}
