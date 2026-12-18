import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/** Joint angles in radians, relative to the model's rest pose. */
export type Pose = { yaw: number; shoulder: number; elbow: number; wrist: number };

const name = (n: string) => THREE.PropertyBinding.sanitizeNodeName(n);

/**
 * "Robotic Manipulator" by Makke (CC BY 4.0) ships as loose parts with no rig.
 * This rebuilds a joint chain from the part pivots: base → turret (yaw) →
 * shoulder → elbow → wrist, plus a marker at the gripper tip.
 */
export class RobotRig {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  readonly root = new THREE.Group();
  private turret = new THREE.Group();
  private shoulder = new THREE.Group();
  private elbow = new THREE.Group();
  private wrist = new THREE.Group();
  private tip = new THREE.Object3D();
  private base = new THREE.Object3D();
  private v = new THREE.Vector3();
  width = 1;
  height = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.3;

    this.scene.add(new THREE.HemisphereLight(0xf4f6f8, 0x6b7079, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(3, 6, 5);
    const rim = new THREE.DirectionalLight(0xffd2bd, 1.6);
    rim.position.set(-5, 3, -4);
    // Cool back light so the graphite links read against the dark stage.
    const back = new THREE.DirectionalLight(0xbfe3ff, 2.2);
    back.position.set(2, 5, -6);
    this.scene.add(key, rim, back, this.root);
    this.camera.position.set(0, 1.25, 6);
    this.camera.lookAt(0, 0.45, 0);
    this.camera.updateMatrixWorld(true);
  }

  async load(url: string) {
    const gltf = await new GLTFLoader().loadAsync(url);
    const model = gltf.scene;
    this.root.add(model);
    model.updateMatrixWorld(true);

    const part = (n: string) => {
      const o = model.getObjectByName(name(n));
      if (!o) throw new Error(`Robot part missing: ${n}`);
      return o;
    };
    const pivotAt = (g: THREE.Group, n: string) => {
      part(n).getWorldPosition(g.position);
      this.root.add(g);
    };

    // Pivots sit at each part's own origin, where the model's author placed the joints.
    this.root.add(this.turret);
    pivotAt(this.shoulder, "Cylinder.004");
    pivotAt(this.elbow, "Cube.003");
    pivotAt(this.wrist, "Cylinder.014");

    // Tip marker: bottom-centre of the two claw fingers in the rest pose.
    const grip = new THREE.Box3().setFromObject(part("Cylinder.001")).union(new THREE.Box3().setFromObject(part("Cylinder.018")));
    grip.getCenter(this.tip.position);
    this.tip.position.y = grip.min.y + (grip.max.y - grip.min.y) * 0.08;
    this.root.add(this.tip);
    this.base.position.set(0, -0.39, 0); // underside of the base plate
    this.root.add(this.base);

    // Nest the chain; attach() keeps every part where it is in the world.
    this.wrist.attach(part("Cylinder.014"));
    this.wrist.attach(this.tip);
    this.elbow.attach(part("Cube.003"));
    this.elbow.attach(part("Cube.002"));
    this.elbow.attach(this.wrist);
    this.shoulder.attach(part("Cylinder.004"));
    this.shoulder.attach(this.elbow);
    this.turret.attach(part("Cylinder.006"));
    this.turret.attach(part("Cylinder.007"));
    this.turret.attach(this.shoulder);

    // Brand accent on the gripper pads; everything else keeps the model's graphite finish.
    model.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (!m || !("color" in m)) return;
      if (m.name === "Material.009") m.color.set("#ff5a1f");
      m.metalness = Math.min(m.metalness ?? 0, 0.55);
      m.roughness = Math.max(m.roughness ?? 0.5, 0.38);
    });

    // Model units are ~10 tall; normalise to ~1 and turn side-on, reaching to screen right.
    this.root.scale.setScalar(0.1);
    this.root.rotation.y = -Math.PI / 2;
  }

  /** Planar pose: wrist counter-rotates so the claw always points straight down. */
  arm(shoulder: number, elbow: number, tilt = 0): Pose {
    return { yaw: 0, shoulder, elbow, wrist: -(shoulder + elbow) + tilt };
  }

  /**
   * Two-joint inverse kinematics in screen space (damped Gauss-Newton, warm-started).
   * Returns shoulder/elbow angles that put the gripper tip on (x, y).
   */
  solve(x: number, y: number, guess: { s: number; e: number }, tilt = 0, iterations = 6) {
    let { s, e } = guess;
    const at = (a: number, b: number) => {
      this.setPose(this.arm(a, b, tilt));
      return this.tipScreen();
    };
    const h = 1e-3;
    for (let k = 0; k < iterations; k++) {
      const p = at(s, e);
      const rx = x - p.x;
      const ry = y - p.y;
      if (rx * rx + ry * ry < 0.04) break;
      const ps = at(s + h, e);
      const pe = at(s, e + h);
      const a = (ps.x - p.x) / h, b = (pe.x - p.x) / h;
      const c = (ps.y - p.y) / h, d = (pe.y - p.y) / h;
      const lambda = 40; // damping keeps steps sane near full extension
      // (JᵀJ + λI)⁻¹ Jᵀ r
      const m00 = a * a + c * c + lambda, m01 = a * b + c * d, m11 = b * b + d * d + lambda;
      const g0 = a * rx + c * ry, g1 = b * rx + d * ry;
      const det = m00 * m11 - m01 * m01;
      s += (m11 * g0 - m01 * g1) / det;
      e += (m00 * g1 - m01 * g0) / det;
      s = Math.max(-1.9, Math.min(0.35, s));
      e = Math.max(-2.3, Math.min(0.5, e));
    }
    return { s, e };
  }

  setPose(p: Pose) {
    this.turret.rotation.y = p.yaw;
    this.shoulder.rotation.x = p.shoulder;
    this.elbow.rotation.x = p.elbow;
    this.wrist.rotation.x = p.wrist;
    this.root.updateMatrixWorld(true);
  }

  resize(w: number, h: number) {
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  /** Screen position (CSS px within the canvas) of a world point. */
  private toScreen(o: THREE.Object3D) {
    o.getWorldPosition(this.v).project(this.camera);
    return { x: (this.v.x * 0.5 + 0.5) * this.width, y: (-this.v.y * 0.5 + 0.5) * this.height };
  }
  tipScreen() {
    return this.toScreen(this.tip);
  }
  baseScreen() {
    return this.toScreen(this.base);
  }

  /** Half the base plate's on-screen width, in px (plate radius ≈ 1.75 model units). */
  baseHalfWidth() {
    return Math.abs(this.toScreen(this.base).y - this.toScreen(this.shoulder).y) * (1.75 / 3.14);
  }

  /**
   * Highest point of the arm on screen (smallest y, CSS px) in the current pose, estimated from
   * the joints plus the arm's thickness. (A world bounding box over-reports badly once links rotate.)
   */
  screenTop() {
    const base = this.toScreen(this.base);
    const shoulder = this.toScreen(this.shoulder);
    const pad = Math.abs(base.y - shoulder.y) * 0.42; // ~ half a link's girth, in px
    const ys = [this.shoulder, this.elbow, this.wrist].map((o) => this.toScreen(o).y);
    return Math.min(...ys) - pad;
  }

  /** Move the robot so that its base plate sits on screen point (x, y). */
  placeBaseAt(x: number, y: number) {
    this.placeAt(this.base, x, y);
  }

  /** Move the robot so that, in the current pose, the gripper tip lands on screen point (x, y). */
  placeTipAt(x: number, y: number) {
    this.placeAt(this.tip, x, y);
  }

  private placeAt(marker: THREE.Object3D, x: number, y: number) {
    const tipW = marker.getWorldPosition(new THREE.Vector3());
    const ndc = tipW.clone().project(this.camera);
    const target = new THREE.Vector3((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1, ndc.z).unproject(this.camera);
    this.root.position.add(target.sub(tipW));
    this.root.updateMatrixWorld(true);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const m = mesh.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose());
    });
  }
}
