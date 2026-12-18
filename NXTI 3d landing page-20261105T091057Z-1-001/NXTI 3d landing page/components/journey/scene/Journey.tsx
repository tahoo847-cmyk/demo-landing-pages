"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { suspend } from "suspend-react";
import * as THREE from "three";
import { DONE, jr } from "../state";
import { PATH, ROLE_POINTS, WORLD } from "../path";
import { journeyTextures, TAP_AT } from "../ui/screens";

/** The ivory of Section 03's backdrop. Distant parts of the pathway fade into it, which reads as real depth. */
const HAZE = new THREE.Color("#f1e5d6");
/** Where the camera rides relative to the coin while following it, and where it looks. */
// Directly behind and a little above, looking just left of the coin: the coin reads centre-right and the pathway
// carries on ahead of it into depth.
const FOLLOW = { from: new THREE.Vector3(-0.25, 0.5, 2.85), look: new THREE.Vector3(-0.45, -0.1, -1.0) };

const COIN_URL = "/assets/journey/coin.glb";
const PHONE_URL = "/assets/journey/phone.glb";

/** The camera frames by height, so a narrow window would crop the sides. Pulling back keeps this aspect's width in view. */
const SAFE_ASPECT = 1.75;
/** The phone model is 15 units long; this makes it about 2.55 scene units tall. */
const PHONE_SCALE = 0.17;
/** Display area on the phone model, in its own units: 6.5 x 14.3 with rounded corners, just above the glass. */
const DISPLAY = { w: 6.5, h: 14.3, r: 0.85, lift: 0.836 };

/** The four stages behind one payment, as coin tints: the stablecoin itself first, then the Challenge's palette. */
const STACK = ["#d8b46a", "#c4cdc7", "#2f8a6c", "#1b5a47"];
const FOREST = new THREE.Color("#062a20");
const glsl = (c: THREE.Color) => `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`;

// ---------------------------------------------------------------------------------------------------------------
// Coin

/**
 * Dresses the coin's metal: a thin forest-green enamel band in both faces, the NxtFi wordmark engraved into the front
 * face and filled with the same enamel, and a soft light sweep for the conversion moment. The wordmark is sampled in
 * the coin's own space, so it is part of the surface and turns with the coin.
 */
function dressCoin(material: THREE.MeshPhysicalMaterial, mark: THREE.Texture, shine: { value: number }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uShine = shine;
    shader.uniforms.uMark = { value: mark };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCoin;\nvarying vec3 vCoinN;\nvarying vec3 vTx;\nvarying vec3 vTy;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vCoin = position;
        vCoinN = normal;
        vTx = normalize(normalMatrix * vec3(1.0, 0.0, 0.0));
        vTy = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vCoin;
        varying vec3 vCoinN;
        varying vec3 vTx;
        varying vec3 vTy;
        uniform float uShine;
        uniform sampler2D uMark;`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        float coinR = length(vCoin.xy);
        float coinBand = smoothstep(0.615, 0.625, coinR) * (1.0 - smoothstep(0.645, 0.655, coinR));
        // The wordmark covers x -0.58..0.58 and y -0.29..0.29 of the unit-radius front face (+Z).
        vec2 markUv = vec2(vCoin.x / 1.16 + 0.5, vCoin.y / 0.58 + 0.5);
        float onFace = step(0.6, vCoinN.z) * step(0.0, markUv.x) * step(markUv.x, 1.0) * step(0.0, markUv.y) * step(markUv.y, 1.0);
        float markH = texture2D(uMark, markUv).r * onFace;
        float markFill = smoothstep(0.42, 0.62, markH);
        float enamel = max(coinBand, markFill);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(FOREST)}, enamel);`,
      )
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.3, enamel);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, enamel);")
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        // Engraved: the surface steps down into each letter, so the bevel catches light from any angle.
        vec2 markStep = vec2(2.0 / 1024.0, 2.0 / 512.0);
        float gx = texture2D(uMark, markUv + vec2(markStep.x, 0.0)).r - texture2D(uMark, markUv - vec2(markStep.x, 0.0)).r;
        float gy = texture2D(uMark, markUv + vec2(0.0, markStep.y)).r - texture2D(uMark, markUv - vec2(0.0, markStep.y)).r;
        normal = normalize(normal + (gx * vTx + gy * vTy) * 1.6 * onFace);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float sweep = (vCoin.x * 0.8 + vCoin.y) - (uShine * 3.6 - 1.8);
        totalEmissiveRadiance += vec3(1.0, 0.93, 0.8) * exp(-sweep * sweep * 9.0) * 0.32 * step(0.001, uShine) * (1.0 - step(0.999, uShine));`,
      );
  };
  material.customProgramCacheKey = () => "nxtfi-coin-mark";
}

// ---------------------------------------------------------------------------------------------------------------
// Phones

/** The display: two interface states cross-faded, a press-and-ring tap, a mint arrival pulse and a faint glass sheen. */
function screenMaterial(a: THREE.Texture, b: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uA: { value: a },
      uB: { value: b },
      uMix: { value: 0 },
      uTap: { value: 0 },
      uPulse: { value: 0 },
      uTapAt: { value: new THREE.Vector2(TAP_AT.u, TAP_AT.v) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = -mv.xyz;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D uA;
      uniform sampler2D uB;
      uniform float uMix;
      uniform float uTap;
      uniform float uPulse;
      uniform vec2 uTapAt;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        // The next state wipes down from the top, like a screen refreshing, rather than ghosting over the last one.
        float wipe = 1.0 - smoothstep(uMix * 1.08 - 0.04, uMix * 1.08, 1.0 - vUv.y);
        vec3 c = mix(texture2D(uA, vUv).rgb, texture2D(uB, vUv).rgb, wipe);
        // Screen-space distance, corrected for the display's tall aspect.
        vec2 p = vec2(vUv.x, vUv.y * 2.2);
        float tap = distance(p, vec2(uTapAt.x, uTapAt.y * 2.2));
        float press = (1.0 - smoothstep(0.0, 0.5, abs(uTap - 0.35) * 2.0)) * (1.0 - smoothstep(0.38, 0.42, tap)) * step(0.001, uTap);
        c *= 1.0 - press * 0.18;
        float ring = smoothstep(0.012, 0.0, abs(tap - uTap * 0.32)) * (1.0 - uTap) * step(0.001, uTap);
        c = mix(c, vec3(1.0), ring * 0.6);
        float pulse = smoothstep(0.02, 0.0, abs(distance(p, vec2(0.5, 1.1)) - uPulse * 1.2)) * (1.0 - uPulse) * step(0.001, uPulse);
        c = mix(c, vec3(0.25, 0.76, 0.6), pulse * 0.7);
        float sheen = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 3.0);
        gl_FragColor = vec4(c + sheen * 0.16, 1.0);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
}

/** Rounded display plane in the phone model's own space: lying on the glass, facing +Y, top of the UI toward -Z. */
function displayGeometry() {
  const { w, h, r } = DISPLAY;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ShapeGeometry(s, 10);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  g.rotateX(-Math.PI / 2);
  g.translate(0, DISPLAY.lift, 0);
  return g;
}

/** Premium device finishes in place of the source's flat greys. Shared by both phones. */
function phoneMaterials() {
  const body = new THREE.MeshPhysicalMaterial({ color: "#3a403d", metalness: 0.85, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#050807", metalness: 0, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04 });
  const housing = new THREE.MeshPhysicalMaterial({ color: "#1c201e", metalness: 0.6, roughness: 0.25, clearcoat: 0.8 });
  const lens = new THREE.MeshPhysicalMaterial({ color: "#020303", metalness: 0.2, roughness: 0.05, clearcoat: 1 });
  const flash = new THREE.MeshStandardMaterial({ color: "#f3efe3", roughness: 0.5 });
  const ports = new THREE.MeshStandardMaterial({ color: "#0b0d0c", roughness: 0.8 });
  return { body, glass, housing, lens, flash, ports };
}

// ---------------------------------------------------------------------------------------------------------------

type Pin = { el: HTMLElement; at: () => THREE.Vector3; show: () => number };

export function Journey({ onReady }: { onReady: () => void }) {
  const coinGltf = useGLTF(COIN_URL);
  const phoneGltf = useGLTF(PHONE_URL);
  const { sender, receiver, mark } = suspend(journeyTextures, ["nxtfi-journey"]);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);

  const coins = useRef<THREE.Group>(null);
  const phoneA = useRef<THREE.Group>(null);
  const phoneB = useRef<THREE.Group>(null);
  const baseLine = useRef<THREE.Mesh>(null);
  const trailLine = useRef<THREE.Mesh>(null);
  const nodes = useRef<(THREE.Group | null)[]>([]);
  const warmLight = useRef<THREE.DirectionalLight>(null);
  const mouse = useRef(new THREE.Vector2());
  const damped = useRef(new THREE.Vector2());
  const pins = useRef<Pin[]>([]);
  const roleRows = useRef<HTMLElement[]>([]);

  // ---- Stablecoin: one geometry, four materials. The first is the stablecoin itself; the others only join the stack.
  const coin = useMemo(() => {
    const mesh = coinGltf.scene.getObjectByProperty("type", "Mesh") as THREE.Mesh;
    const geometry = (mesh.geometry as THREE.BufferGeometry).clone();
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    const radius = (box.max.x - box.min.x) / 2;
    geometry.center();
    geometry.scale(1 / radius, 1 / radius, 1 / radius);
    const source = mesh.material as THREE.MeshStandardMaterial;
    const shine = { value: 0 };
    const materials = STACK.map((tint, i) => {
      // Shaded as true metal in its own tint, keeping the model's surface detail from its normal, roughness and AO maps.
      const m = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(tint),
        metalness: 1,
        roughness: i === 0 ? 0.26 : 0.36,
        anisotropy: 0.6,
        anisotropyRotation: Math.PI / 4,
        metalnessMap: source.metalnessMap,
        roughnessMap: source.roughnessMap,
        normalMap: source.normalMap,
        normalScale: new THREE.Vector2(1.4, 1.4),
        aoMap: source.aoMap,
        clearcoat: 0.8,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.4,
        // Only the stablecoin fades; the three stage coins grow out of it instead, so they stay solid and sort cleanly.
        transparent: i === 0,
      });
      dressCoin(m, mark, shine);
      return m;
    });
    return { geometry, materials, shine };
  }, [coinGltf.scene, mark]);

  // ---- Phones: the source geometry once, two device instances, each with its own display.
  const phone = useMemo(() => {
    const byName = (name: string) => (phoneGltf.scene.getObjectByName(name) as THREE.Mesh).geometry as THREE.BufferGeometry;
    const m = phoneMaterials();
    const parts = [
      { geometry: byName("SM_GenericPhone_Body_M_GenericPhone_Body_0"), material: m.body },
      { geometry: byName("SM_GenericPhone_Buttons_M_GenericPhone_Body_0"), material: m.body },
      { geometry: byName("SM_GenericPhone_SimTray_M_GenericPhone_Body_0"), material: m.body },
      { geometry: byName("SM_GenericPhone_Screen_M_GenericPhone_Glass_0"), material: m.glass },
      { geometry: byName("SM_GenericPhone_CameraHousing_M_GenericPhone_CameraHousing_0"), material: m.housing },
      { geometry: byName("SM_GenericPhone_CameraLens_M_GenericPhone_Lens_0"), material: m.lens },
      { geometry: byName("SM_GenericPhone_Flash_M_GenericPhone_Flash_0"), material: m.flash },
      { geometry: byName("SM_GenericPhone_Ports_M_GenericPhone_Ports_0"), material: m.ports },
    ];
    return {
      parts,
      display: displayGeometry(),
      senderScreen: screenMaterial(sender[0], sender[1]),
      receiverScreen: screenMaterial(receiver[0], receiver[1]),
    };
  }, [phoneGltf.scene, sender, receiver]);

  // ---- The 3D pathway: a quiet base line the whole way, and a mint trail drawn behind the coin as it travels.
  const lines = useMemo(
    () => ({
      base: new THREE.TubeGeometry(PATH, 320, 0.006, 8, false),
      trail: new THREE.TubeGeometry(PATH, 320, 0.013, 10, false),
    }),
    [],
  );
  const baseMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#10201b", transparent: true, opacity: 0 }), []);
  const trailMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#2fae86", transparent: true, opacity: 0 }), []);
  const nodeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0e6b52", roughness: 0.3, metalness: 0.3, transparent: true }), []);
  const haloMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3fc39a", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), []);

  // The ivory haze only exists once the ivory backdrop is in; The Challenge's dark scene never sees it.
  const fog = useMemo(() => new THREE.Fog(HAZE, 400, 500), []);
  useEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  useLayoutEffect(() => onReady(), [onReady]);

  // Labels live in the DOM so they stay crisp; the scene only moves them.
  useEffect(() => {
    const find = (key: string) => document.querySelector<HTMLElement>(`[data-pin="${key}"]`);
    const list: Pin[] = [];
    // Beneath each device, clear of the navbar above and of the display itself.
    const above = new THREE.Vector3(0, -1.42, 0);
    const outA = new THREE.Vector3();
    const outB = new THREE.Vector3();
    const elA = find("phone-a");
    if (elA) list.push({ el: elA, at: () => (phoneA.current ? phoneA.current.localToWorld(outA.copy(above)) : outA), show: () => jr.lA });
    const elB = find("phone-b");
    if (elB) list.push({ el: elB, at: () => (phoneB.current ? phoneB.current.localToWorld(outB.copy(above)) : outB), show: () => jr.lB });
    [0, 1, 2, 3].forEach((i) => {
      const el = find(`stack-${i}`);
      const local = new THREE.Vector3(1.12, 0, 0);
      const out = new THREE.Vector3();
      if (el) list.push({ el, at: () => (coins.current?.children[i] ? coins.current.children[i].localToWorld(out.copy(local)) : out), show: () => jr.lStack });
    });
    // One role label at a time: only the active role shows; passed and waiting roles stay quiet in the 3D view.
    const levels = [() => jr.n0, () => jr.n1, () => jr.n2, () => jr.n3];
    ROLE_POINTS.forEach((point, i) => {
      const el = find(`node-${i}`);
      if (el) list.push({ el, at: () => point, show: () => THREE.MathUtils.clamp((levels[i]() - DONE) / (1 - DONE), 0, 1) * jr.path });
    });
    pins.current = list;
    roleRows.current = Array.from(document.querySelectorAll<HTMLElement>("[data-role]"));
    return () => {
      pins.current = [];
      roleRows.current = [];
    };
  }, []);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => mouse.current.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const tmp = useMemo(
    () => ({ v: new THREE.Vector3(), p: new THREE.Vector3(), cam: new THREE.Vector3(), look: new THREE.Vector3(), aPos: new THREE.Vector3() }),
    [],
  );

  useFrame(({ size }, dt) => {
    damped.current.lerp(mouse.current, 1 - Math.exp(-dt * 3));
    const mx = damped.current.x * jr.parallax;
    const my = damped.current.y * jr.parallax;
    const compact = size.width < 1024;
    const framed = compact ? 1.6 : Math.max(1, SAFE_ASPECT / (size.width / size.height));

    // ---- Where the coin is on the pathway this frame. The camera can ride behind it, so this comes first.
    PATH.getPointAt(THREE.MathUtils.clamp(jr.at, 0, 1), tmp.p);
    tmp.p.y += 0.26;

    // ---- Camera: its own framing, blended with a follow shot that rides behind the coin and looks ahead of it.
    // The framing distance is measured from the look-at point, so the window-aspect pull-back works for every shot.
    tmp.look.set(jr.tx, jr.ty, jr.tz).lerp(tmp.v.copy(tmp.p).add(FOLLOW.look), jr.follow);
    tmp.cam.set(jr.cx, jr.cy, jr.cz).lerp(tmp.v.copy(tmp.p).add(FOLLOW.from), jr.follow);
    tmp.cam.sub(tmp.look).multiplyScalar(framed).add(tmp.look);
    camera.position.set(tmp.cam.x + mx * 0.1, tmp.cam.y - my * 0.07, tmp.cam.z);
    camera.lookAt(tmp.look);

    // ---- Haze: none in The Challenge, gentle depth once the ivory backdrop is in.
    // Starts beyond the phones' framing distance, so only the far pathway softens, never the devices in shot.
    fog.near = THREE.MathUtils.lerp(400, 10, jr.warm);
    fog.far = THREE.MathUtils.lerp(500, 34, jr.warm);

    // ---- Phones rise into place from below and behind, so every entrance has depth.
    const a = phoneA.current;
    if (a) {
      tmp.aPos.copy(WORLD.a).lerp(WORLD.aEnd, jr.aMove);
      const e = 1 - jr.a;
      // In the closing shot it rises straight up into place, never sliding in under the copy column.
      a.position.set(tmp.aPos.x - e * 0.6 * (1 - jr.aMove), tmp.aPos.y - e * 2.6, tmp.aPos.z - e * 1.6 * (1 - jr.aMove));
      a.rotation.set(jr.aRx + e * 0.4 - my * 0.02, jr.aRy + mx * 0.04 - e * 0.5, 0);
      a.visible = jr.a > 0.002;
    }
    const b = phoneB.current;
    if (b) {
      const e = 1 - jr.b;
      b.position.set(WORLD.b.x + e * 0.8, WORLD.b.y - e * 2.4, WORLD.b.z - e * 2.4);
      b.rotation.set(e * 0.3 - my * 0.02, jr.bRy + mx * 0.04, 0);
      b.visible = jr.b > 0.002;
    }
    const s = phone.senderScreen.uniforms;
    s.uMix.value = jr.sent;
    s.uTap.value = jr.tap;
    const r = phone.receiverScreen.uniforms;
    r.uMix.value = jr.received;
    r.uPulse.value = jr.pulse;

    // ---- Pathway: a faint base line, a mint trail drawn up to the coin, and nodes at their varying depths.
    if (baseLine.current && trailLine.current) {
      const count = lines.trail.index!.count;
      lines.trail.setDrawRange(0, Math.floor((count * jr.trail) / 6) * 6);
      baseLine.current.visible = trailLine.current.visible = jr.path > 0.002;
    }
    baseMat.opacity = jr.path * 0.18;
    trailMat.opacity = jr.path;
    nodeMat.opacity = jr.path;
    haloMat.opacity = jr.path * 0.38;
    const level = [jr.n0, jr.n1, jr.n2, jr.n3];
    nodes.current.forEach((n, i) => {
      if (!n) return;
      n.visible = jr.path > 0.002;
      n.scale.setScalar(0.75 + level[i] * 0.45);
      const halo = n.children[1] as THREE.Mesh;
      halo.scale.setScalar(0.5 + level[i] * 0.9);
      halo.quaternion.copy(camera.quaternion);
    });
    for (const row of roleRows.current) row.style.setProperty("--on", level[Number(row.dataset.role)].toFixed(3));

    // ---- Coin
    const group = coins.current;
    if (group) {
      group.position.set(jr.px, jr.py, jr.pz).lerp(tmp.p, jr.onPath);
      group.rotation.set(jr.rx + my * 0.03, jr.ry + mx * 0.05, jr.rz);
      group.scale.setScalar(jr.scale);
      group.visible = jr.coin > 0.002;
      group.children.forEach((c, i) => {
        // Opens into a stack along the coin's own axis, one coin per stage, and closes back into the single stablecoin.
        c.position.set(0, 0, (1.5 - i) * 0.5 * jr.spread);
        c.visible = i === 0 || jr.spread > 0.01;
        c.scale.setScalar(i === 0 ? 1 : THREE.MathUtils.lerp(0.001, 1, Math.min(1, jr.spread * 1.4)));
      });
      coin.materials[0].opacity = jr.coin;
      coin.shine.value = jr.shine;
    }

    if (warmLight.current) warmLight.current.intensity = jr.warm * 1.1;

    // ---- DOM labels, placed from this frame's transforms rather than last frame's.
    a?.updateMatrixWorld();
    b?.updateMatrixWorld();
    group?.updateMatrixWorld();
    camera.updateMatrixWorld();
    const half = { w: size.width / 2, h: size.height / 2 };
    for (const pin of pins.current) {
      const show = pin.show();
      if (show <= 0.002) {
        if (pin.el.style.opacity !== "0") pin.el.style.opacity = "0";
        continue;
      }
      tmp.v.copy(pin.at()).project(camera);
      // Behind the camera: hide rather than mirror onto the screen.
      if (tmp.v.z > 1) {
        pin.el.style.opacity = "0";
        continue;
      }
      const px = (tmp.v.x + 1) * half.w;
      // Role labels never sit in the copy column; they fade out as their node passes behind it.
      const clear = pin.el.dataset.pin?.startsWith("node-") && !compact ? THREE.MathUtils.smoothstep(px / size.width, 0.4, 0.47) : 1;
      pin.el.style.opacity = (show * clear).toFixed(3);
      pin.el.style.transform = `translate3d(${px.toFixed(1)}px, ${((1 - tmp.v.y) * half.h).toFixed(1)}px, 0)`;
    }
  });

  // A plain function, not a component, so React never treats the two devices as new elements and remounts them.
  const device = (screen: THREE.ShaderMaterial) => (
    // The source model lies flat with its display facing +Y; standing it up turns the display toward the camera.
    <group rotation={[Math.PI / 2, 0, 0]} scale={PHONE_SCALE} position={[0, 0, -0.4 * PHONE_SCALE]}>
      {phone.parts.map((part, i) => (
        <mesh key={i} geometry={part.geometry} material={part.material} />
      ))}
      <mesh geometry={phone.display} material={screen} />
    </group>
  );

  return (
    <>
      <directionalLight ref={warmLight} color="#ffd9b0" position={[5, 3, 6]} intensity={0} />

      <group ref={phoneA}>{device(phone.senderScreen)}</group>
      <group ref={phoneB}>{device(phone.receiverScreen)}</group>

      <mesh ref={baseLine} geometry={lines.base} material={baseMat} frustumCulled={false} />
      <mesh ref={trailLine} geometry={lines.trail} material={trailMat} frustumCulled={false} />
      {ROLE_POINTS.map((point, i) => (
        <group key={i} position={point} ref={(g) => { nodes.current[i] = g; }}>
          <mesh material={nodeMat}>
            <sphereGeometry args={[0.06, 24, 24]} />
          </mesh>
          <mesh material={haloMat}>
            <ringGeometry args={[0.1, 0.115, 48]} />
          </mesh>
        </group>
      ))}

      <group ref={coins}>
        {STACK.map((_, i) => (
          <mesh key={i} geometry={coin.geometry} material={coin.materials[i]} castShadow renderOrder={4 - i} />
        ))}
      </group>
    </>
  );
}

useGLTF.preload(COIN_URL);
useGLTF.preload(PHONE_URL);
