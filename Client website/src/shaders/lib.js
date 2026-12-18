// Procedural GLSL library: replaces downloaded textures (noise, beams, caustics,
// grain, spectrum). Exported as strings so Vite and plain ES-module pages share them.

export const NOISE = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2  hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x), mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p*=2.03; a*=.5; } return s; }
`;

// Spectral colour. cosine palette (I. Quilez) tuned to a physically ordered rainbow,
// plus an approximate wavelength→RGB for prism dispersion.
export const SPECTRUM = /* glsl */ `
vec3 spectral(float t){ // t: 0 = red … 1 = violet
  vec3 c = .5 + .5*cos(6.28318*(vec3(1.0) * (t*.82) + vec3(0.0, .33, .67)) + 3.14159);
  return pow(c, vec3(1.15));
}
vec3 wavelengthRGB(float nm){ // 380..750
  float t;
  vec3 c = vec3(0.);
  if(nm<440.){ t=(nm-380.)/60.; c=vec3(-(t-1.)*.6, 0., 1.); }
  else if(nm<490.){ t=(nm-440.)/50.; c=vec3(0., t, 1.); }
  else if(nm<510.){ t=(nm-490.)/20.; c=vec3(0., 1., 1.-t); }
  else if(nm<580.){ t=(nm-510.)/70.; c=vec3(t, 1., 0.); }
  else if(nm<645.){ t=(nm-580.)/65.; c=vec3(1., 1.-t, 0.); }
  else c=vec3(1.,0.,0.);
  float fall = nm<420. ? .3+.7*(nm-380.)/40. : nm>700. ? .3+.7*(750.-nm)/50. : 1.;
  return c*fall;
}
// thin-film interference: iridescent silver
vec3 thinFilm(float cosTheta, float thickness){
  float d = thickness * cosTheta;
  return .5 + .5*cos(6.28318*(vec3(d) / vec3(.65,.53,.44)));
}
`;

// Animated caustics (two layered domain-warped Voronoi fields). No texture needed.
export const CAUSTICS = /* glsl */ `
float voronoiEdge(vec2 p, float t){
  vec2 i=floor(p), f=fract(p); float d1=8., d2=8.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec2 g=vec2(x,y); vec2 o=hash22(i+g); o=.5+.45*sin(t+6.2831*o);
    float d=length(g+o-f);
    if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d;
  }
  return d2-d1;
}
float caustics(vec2 p, float t){
  p += .35*vec2(fbm(p*.6+t*.05), fbm(p*.6-t*.04));
  float a = voronoiEdge(p*1.6, t*.7), b = voronoiEdge(p*2.3+3.1, -t*.55);
  return pow(1.-smoothstep(0.,.18,a),3.)*.65 + pow(1.-smoothstep(0.,.14,b),3.)*.45;
}
`;

// ---------- complete materials (vertex/fragment pairs) ----------

/** Additive volumetric light shaft (cone or box); replaces the reference's beam PNG. */
export const beamShader = {
  uniforms: { uTime: { value: 0 }, uColor: { value: null }, uIntensity: { value: 1 }, uSpectral: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uIntensity, uSpectral; uniform vec3 uColor;
    varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    ${NOISE}${SPECTRUM}
    void main(){
      float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);        // soft cone edges
      float along = smoothstep(0., .25, vUv.y) * (1. - smoothstep(.55, 1., vUv.y)*.6);
      float dust = .75 + .25*fbm(vec2(vUv.x*6., vUv.y*3. - uTime*.15));
      vec3 col = mix(uColor, spectral(vUv.x), uSpectral);
      gl_FragColor = vec4(col * edge * along * dust * uIntensity, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Prism output: fan of dispersed light (plane, additive). uSpread animates on scroll. */
export const spectrumFanShader = {
  uniforms: { uTime: { value: 0 }, uSpread: { value: 1 }, uIntensity: { value: 1 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uSpread, uIntensity; varying vec2 vUv;
    ${NOISE}${SPECTRUM}
    void main(){
      vec2 p = vUv - vec2(0., .5);              // origin at the prism exit (left-centre)
      float r = p.x;                            // distance travelled
      float ang = p.y / max(r, .001);           // angular position in the fan
      float halfW = .05 + .32 * uSpread;
      float t = clamp(ang / halfW * .5 + .5, 0., 1.);
      float inside = smoothstep(1., .82, abs(ang / halfW));
      float fade = smoothstep(0., .04, r) * (1. - smoothstep(.55, 1., r));
      float nm = mix(700., 400., t);
      vec3 col = wavelengthRGB(nm) * (.85 + .15*vnoise(vec2(t*40., uTime*.6)));
      gl_FragColor = vec4(col * inside * fade * uIntensity, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Iridescent silver line (floor seams, frame edges): thin-film shimmer travelling along u. */
export const iridescentLineShader = {
  uniforms: { uTime: { value: 0 }, uIntensity: { value: 1.6 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv; varying vec3 vW;
    void main(){ vUv=uv;
      vec4 w = modelMatrix * vec4(position,1.);
      #ifdef USE_INSTANCING
        w = modelMatrix * instanceMatrix * vec4(position,1.);
      #endif
      vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uIntensity; varying vec2 vUv; varying vec3 vW;
    ${SPECTRUM}
    void main(){
      float s = vW.z*.18 + vW.x*.18 - uTime*.12;
      vec3 film = thinFilm(.5+.5*sin(s*6.2831), 1.9);
      vec3 silver = vec3(.80,.82,.90);
      gl_FragColor = vec4(mix(silver, film, .35) * uIntensity, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Full-screen film grain + vignette for the ENVIRONMENT layer only (never artwork). */
export const grainShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAmount: { value: .045 }, uVignette: { value: .35 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uAmount, uVignette; varying vec2 vUv;
    ${NOISE}
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float g = hash12(vUv*vec2(1920.,1080.) + fract(uTime)*100.) - .5;
      float v = 1. - uVignette*pow(length(vUv-.5)*1.25, 2.);
      gl_FragColor = vec4(c.rgb*v + g*uAmount, c.a);
    }`,
};

/** GPU-animated drifting motes (one draw call). */
export const particlesShader = {
  uniforms: { uTime: { value: 0 }, uSize: { value: 9 }, uPixelRatio: { value: 1 }, uBounds: { value: null } },
  vertexShader: /* glsl */ `
    uniform float uTime, uSize, uPixelRatio; uniform vec3 uBounds;
    attribute float aSeed; varying float vA; varying float vSeed;
    void main(){
      vec3 p = position;
      p.y = mod(p.y + uTime*(.05+.08*aSeed), uBounds.y);          // slow upward drift (buoyant)
      p.x += sin(uTime*.3 + aSeed*20.)*.25; p.z += cos(uTime*.25 + aSeed*13.)*.25;
      vec4 mv = modelViewMatrix*vec4(p,1.);
      gl_PointSize = uSize * uPixelRatio * (.4+.6*aSeed) / -mv.z;
      vA = smoothstep(0., .8, p.y) * (1.-smoothstep(uBounds.y-1.5, uBounds.y, p.y));
      vSeed = aSeed; gl_Position = projectionMatrix*mv;
    }`,
  fragmentShader: /* glsl */ `
    varying float vA; varying float vSeed; ${SPECTRUM}
    void main(){
      float d = length(gl_PointCoord-.5); float a = smoothstep(.5, 0., d);
      vec3 c = mix(vec3(.85,.87,1.), spectral(vSeed), .25);
      gl_FragColor = vec4(c*a*vA*.3, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
