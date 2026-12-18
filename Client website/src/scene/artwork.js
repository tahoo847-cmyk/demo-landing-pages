import * as THREE from 'three';

// AUTHENTICITY LAYER
// Artwork is drawn LAST, opaque, with NoBlending, no tone mapping, no fog and no
// lighting. Any effect drawn earlier (beams, particles, glow) is overwritten at
// those pixels, so nothing simulated ever touches the photograph. Opaque scene
// geometry in front still occludes it through the depth test, which is correct.
// The scene uses no full-screen post-processing, so there is no pass that could alter it.
// The image is never cropped: it is fitted ("contain") inside the frame box.

export const ARTWORK_RENDER_ORDER = 1e6;

function fit(aspect, boxW, boxH) {
  return aspect >= boxW / boxH ? [boxW, boxW / aspect] : [boxH * aspect, boxH];
}

function prep(texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 8;
  return texture;
}

/**
 * @param {object} o
 * @param {THREE.Texture} o.texture  image texture (from public/artwork)
 * @param {number} o.boxW, o.boxH    frame box in world units; the image is fitted, never cropped
 * @param {boolean} o.isPlaceholder  placeholders must also show a visible DOM label
 */
export function createArtworkPlane({ texture, boxW = 2.4, boxH = 1.6, isPlaceholder = true }) {
  prep(texture);
  const aspect = texture.image ? texture.image.width / texture.image.height : boxW / boxH;
  const material = new THREE.MeshBasicMaterial({
    map: texture, toneMapped: false, fog: false, transparent: false,
    blending: THREE.NoBlending, depthWrite: true, depthTest: true,
  });
  const [w, h] = fit(aspect, boxW, boxH);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.renderOrder = ARTWORK_RENDER_ORDER;
  Object.assign(mesh.userData, { isArtwork: true, isPlaceholder, boxW, boxH });
  return mesh;
}

/**
 * Wipe reveal with a clipping plane: pixels are either shown untouched or not drawn.
 * No blending, no scaling, no distortion of the image. Needs renderer.localClippingEnabled = true.
 * @param {number} t 0 = hidden, 1 = fully visible (wipe left → right)
 */
export function setArtworkReveal(mesh, t) {
  if (!mesh.userData.clip) {
    mesh.userData.clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
    mesh.material.clippingPlanes = [mesh.userData.clip];
    mesh.material.needsUpdate = true;
  }
  mesh.updateWorldMatrix(true, false);
  const w = mesh.geometry.parameters.width;
  const left = mesh.localToWorld(new THREE.Vector3(-w / 2, 0, 0)).x;
  const right = mesh.localToWorld(new THREE.Vector3(w / 2, 0, 0)).x;
  mesh.userData.clip.constant = left + (right - left) * THREE.MathUtils.clamp(t, 0, 1) + (t >= 1 ? 0.01 : 0);
}

/** Swap the image (gallery slider). Material settings are never changed. */
export function setArtworkTexture(mesh, texture, isPlaceholder = true) {
  prep(texture);
  const old = mesh.material.map;
  mesh.material.map = texture;
  mesh.material.needsUpdate = true;
  const [w, h] = fit(texture.image.width / texture.image.height, mesh.userData.boxW, mesh.userData.boxH);
  mesh.geometry.dispose();
  mesh.geometry = new THREE.PlaneGeometry(w, h);
  mesh.userData.isPlaceholder = isPlaceholder;
  if (old && old !== texture) old.dispose();
}
