import * as THREE from "three";

export const EMERALD = new THREE.Color("#19c391");

/** Fine circular brushing: rows of varied roughness, so lathe parts read as turned on a lathe. */
function brushed() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  for (let y = 0; y < 256; y++) {
    const v = 150 + Math.round((Math.random() - 0.5) * 70);
    ctx.fillStyle = `rgb(0,${v},0)`;
    ctx.fillRect(0, y, 4, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

/** Travelling light along a path's length (uv.x). Cheap: no textures, no bloom. */
export function signalMaterial(count = 2) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCount: { value: count },
      uIntensity: { value: 0 },
      uColor: { value: EMERALD.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uCount;
      uniform float uIntensity;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float phase = fract(vUv.x * uCount - uTime);
        float pulse = pow(phase, 14.0) * smoothstep(1.0, 0.96, phase);
        gl_FragColor = vec4(uColor * (0.22 + pulse * 1.6) * uIntensity, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createMaterials() {
  const rough = brushed();
  return {
    aluminium: new THREE.MeshPhysicalMaterial({
      color: "#cfd2d4",
      metalness: 1,
      roughness: 1,
      roughnessMap: rough,
      anisotropy: 0.55,
      envMapIntensity: 1.1,
    }),
    aluminiumFilm: new THREE.MeshPhysicalMaterial({
      color: "#c4c9cb",
      metalness: 1,
      roughness: 0.22,
      iridescence: 0.4,
      iridescenceIOR: 1.6,
      iridescenceThicknessRange: [260, 420],
    }),
    graphite: new THREE.MeshPhysicalMaterial({
      color: "#1b1e20",
      metalness: 0.55,
      roughness: 0.42,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    }),
    graphiteMatte: new THREE.MeshStandardMaterial({ color: "#232729", metalness: 0.3, roughness: 0.68 }),
    stone: new THREE.MeshStandardMaterial({ color: "#d8d5ce", metalness: 0, roughness: 0.55 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#1f2b28",
      metalness: 0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.4,
      envMapIntensity: 1.8,
      clearcoat: 1,
      depthWrite: false,
    }),
    emerald: new THREE.MeshStandardMaterial({
      color: "#0b3d30",
      emissive: EMERALD,
      emissiveIntensity: 0.6,
      roughness: 0.35,
      toneMapped: true,
    }),
  };
}

export type Materials = ReturnType<typeof createMaterials>;
