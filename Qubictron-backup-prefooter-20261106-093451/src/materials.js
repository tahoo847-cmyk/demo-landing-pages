import * as THREE from 'three';

// Shared uniforms driving the whole physical -> digital transformation.
export const U = {
  uRadius: { value: 0 },                       // radius of the digital scan wave (m)
  uOrigin: { value: new THREE.Vector2(10.6, 0) }, // wave origin = truck nose
  uTime: { value: 0 },
  uPR: { value: 1 },
  uWire: { value: 0 },                         // global wireframe visibility
  uNet: { value: 0 },                          // logistics network visibility
  uScanVis: { value: 0 },
  uDim: { value: 1 }                           // Section 02: quiets the yard network during the shipment close-up
};

const DIGITAL_BLUE = new THREE.Color(0.32, 0.7, 1.0);

// Patch a standard material: fragments inside the scan radius dissolve away,
// with a blue scan-front glow on the boundary.
export function patchSolid(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRadius = U.uRadius;
    sh.uniforms.uOrigin = U.uOrigin;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvQW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vQW; uniform float uRadius; uniform vec2 uOrigin;
        float qHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('void main() {', `void main() {
        float qd = length(vQW.xz - uOrigin);
        float qn = qHash(floor(vQW * 9.0));
        if (qd < uRadius - qn * 1.4) discard;`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float qb = 1.0 - smoothstep(0.0, 2.2, qd - uRadius);
        qb *= step(0.01, uRadius);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.35, 0.75, 1.0) * 2.4, qb * 0.9);`);
  };
  mat.customProgramCacheKey = () => 'qsolid';
  return mat;
}

const wireVert = /* glsl */`
  uniform float uRadius; uniform vec2 uOrigin; uniform float uSize; uniform float uPR; uniform float uTime;
  #ifdef POINTS
  attribute float aRand;
  #endif
  varying float vA;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float d = length(wp.xz - uOrigin);
    float inside = uRadius - d;
    vA = smoothstep(-0.5, 5.0, inside);
    vA += 2.2 * exp(-inside * inside * 0.35) * step(-1.5, inside);
    vec4 mv = viewMatrix * wp;
    gl_Position = projectionMatrix * mv;
    vA *= clamp(38.0 / -mv.z, 0.28, 1.0); // avoid additive blow-out from the aerial view
    #ifdef POINTS
      vA *= 0.7 + 0.3 * sin(uTime * 2.2 + aRand * 60.0);
      gl_PointSize = max(uSize * (0.55 + aRand) * uPR * (70.0 / -mv.z), 1.1 * uPR);
    #endif
  }`;

const wireFrag = /* glsl */`
  uniform vec3 uColor; uniform float uOpacity; uniform float uWire; varying float vA;
  void main() {
    float a = vA * uOpacity * uWire;
    #ifdef POINTS
      vec2 c = gl_PointCoord - 0.5; float r = length(c);
      if (r > 0.5) discard;
      a *= smoothstep(0.5, 0.0, r);
    #endif
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor, a);
  }`;

export function wireMaterial({ color = DIGITAL_BLUE, opacity = 1, size = 1, points = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uRadius: U.uRadius, uOrigin: U.uOrigin, uTime: U.uTime, uPR: U.uPR, uWire: U.uWire,
      uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uSize: { value: size }
    },
    defines: points ? { POINTS: '' } : {},
    vertexShader: wireVert, fragmentShader: wireFrag,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

// Animated data-flow lines for the logistics network.
export function flowMaterial(color = 0x5cc8ff) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uNet: U.uNet, uDim: U.uDim, uColor: { value: new THREE.Color(color) } },
    vertexShader: /* glsl */`
      attribute float aDist; attribute float aSeed; varying float vDist; varying float vSeed;
      void main(){ vDist = aDist; vSeed = aSeed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uNet; uniform float uDim; uniform vec3 uColor; varying float vDist; varying float vSeed;
      void main(){
        // reveal along the path, then stream pulses
        float reveal = smoothstep(vDist - 6.0, vDist, uNet * (220.0 + vSeed * 40.0));
        float f = fract(vDist * 0.045 - uTime * (0.35 + vSeed * 0.2) + vSeed);
        float pulse = smoothstep(0.0, 0.04, f) * smoothstep(0.22, 0.05, f);
        float a = (0.4 + pulse * 2.2) * reveal * uNet * uDim;
        if (a < 0.003) discard;
        gl_FragColor = vec4(uColor * (1.0 + pulse * 1.5), a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

export function gridMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uRadius: U.uRadius, uOrigin: U.uOrigin, uNet: U.uNet, uWire: U.uWire },
    vertexShader: /* glsl */`varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform float uRadius; uniform vec2 uOrigin; uniform float uNet; uniform float uWire; varying vec3 vW;
      float gl(vec2 p, float s){ vec2 q = p / s; vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); return 1.0 - min(min(g.x, g.y), 1.0); }
      void main(){
        float d = length(vW.xz - uOrigin);
        float inside = smoothstep(0.0, 8.0, uRadius - d);
        float front = exp(-pow((uRadius - d) / 1.5, 2.0)) * step(0.5, uRadius);
        float g = gl(vW.xz, 4.0) * 0.22 + gl(vW.xz, 20.0) * 0.55;
        float fade = 1.0 - smoothstep(50.0, 170.0, length(vW.xz - vec2(0.0, -15.0)));
        float a = (g * inside * (0.4 + 0.6 * uNet) + front * 0.35) * fade * uWire;
        if (a < 0.003) discard;
        gl_FragColor = vec4(vec3(0.25, 0.6, 1.0), a * 0.55);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

export function scanRingMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uScanVis: U.uScanVis },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uScanVis; varying vec2 vUv;
      void main(){
        float a = pow(1.0 - vUv.y, 3.0) * 0.55 + smoothstep(0.08, 0.0, vUv.y) * 0.8;
        float lines = 0.75 + 0.25 * step(0.5, fract(vUv.y * 40.0));
        gl_FragColor = vec4(vec3(0.35, 0.75, 1.0) * 1.6, a * lines * uScanVis);
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
  });
}

export function skyMaterial(sunDir) {
  return new THREE.ShaderMaterial({
    uniforms: { uSunDir: { value: sunDir }, uDigital: { value: 0 }, uIntro: { value: 0 } },
    vertexShader: /* glsl */`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSunDir; uniform float uDigital; uniform float uIntro; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 hor = vec3(1.0, 0.46, 0.17);
        vec3 mid = vec3(0.42, 0.2, 0.13);
        vec3 high = vec3(0.07, 0.07, 0.11);
        vec3 top = vec3(0.012, 0.014, 0.025);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.07, h));
        col = mix(col, high, smoothstep(0.05, 0.28, h));
        col = mix(col, top, smoothstep(0.25, 0.75, h));
        float s = max(dot(d, uSunDir), 0.0);
        // horizontal stretch of the glow along the horizon
        float band = exp(-abs(h) * 22.0) * pow(max(dot(normalize(d.xz), normalize(uSunDir.xz)), 0.0), 6.0);
        col += vec3(1.0, 0.55, 0.22) * band * 0.7;
        col += vec3(1.0, 0.62, 0.3) * pow(s, 48.0) * 0.5 + vec3(0.6, 0.3, 0.14) * pow(s, 8.0) * 0.15;
        col += vec3(1.0, 0.82, 0.55) * pow(s, 260.0) * 2.6;
        if (h < 0.0) col = mix(col, vec3(0.006, 0.005, 0.005), smoothstep(0.0, -0.035, h));
        vec3 night = mix(vec3(0.015, 0.035, 0.07), vec3(0.003, 0.006, 0.014), smoothstep(-0.05, 0.35, h));
        col = mix(col, night, uDigital);
        gl_FragColor = vec4(col * uIntro, 1.0);
      }`,
    side: THREE.BackSide, depthWrite: false
  });
}
