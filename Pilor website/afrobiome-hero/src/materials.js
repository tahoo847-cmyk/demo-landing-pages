import * as THREE from 'three'

// Adds a fresnel rim glow to any built-in material's emissive output.
export function addRim(material, color = '#ff9a6b', power = 2.5, strength = 1.0) {
  const uniforms = {
    rimColor: { value: new THREE.Color(color) },
    rimPower: { value: power },
    rimStrength: { value: strength },
  }
  material.userData.rim = uniforms
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform vec3 rimColor; uniform float rimPower; uniform float rimStrength;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         float rimF = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), rimPower);
         totalEmissiveRadiance += rimColor * rimF * rimStrength;`
      )
  }
  material.customProgramCacheKey = () => `rim-${power}-${strength}`
  material.needsUpdate = true
  return material
}

// Normalise a loaded GLTF scene: centre it and scale so its largest dimension = size.
export function normalise(object, size) {
  const box = new THREE.Box3().setFromObject(object)
  const dims = box.getSize(new THREE.Vector3())
  const centre = box.getCenter(new THREE.Vector3())
  const s = size / Math.max(dims.x, dims.y, dims.z)
  const wrapper = new THREE.Group()
  object.position.sub(centre)
  wrapper.add(object)
  wrapper.scale.setScalar(s)
  return wrapper
}
