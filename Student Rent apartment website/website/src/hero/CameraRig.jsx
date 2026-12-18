import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { heroState, posCurve, lookCurve, lensCurve, INTRO_OFFSET, INTRO_FOV_ADD } from './heroState'

const _pos = new Vector3()
const _look = new Vector3()
const _lens = new Vector3()

/**
 * Drives the camera every frame from scroll progress (GSAP-scrubbed), entrance progress and
 * smoothed pointer input. Pure function of state -> fully reversible when scrolling back.
 */
export default function CameraRig() {
  const { camera, size } = useThree()
  const smooth = useRef({ x: 0, y: 0, w: 1, horizon: -1 })

  useFrame((_, dt) => {
    const s = smooth.current
    const d = Math.min(dt, 0.05)
    const p = MathUtils.clamp(heroState.scroll, 0, 1)
    const intro = heroState.intro
    const e = 1 - intro

    posCurve.getPoint(p, _pos)
    lookCurve.getPoint(p, _look)
    lensCurve.getPoint(p, _lens)

    // entrance: start further back / higher, glide into the composition
    _pos.addScaledVector(INTRO_OFFSET, e * e)
    let hfov = _lens.x + INTRO_FOV_ADD * e

    // pointer parallax: smoothed, damped while scrolling fast, never replaces the scroll path
    s.x = MathUtils.damp(s.x, heroState.pointer.x, 2.2, d)
    s.y = MathUtils.damp(s.y, heroState.pointer.y, 2.2, d)
    const calm = 1 - MathUtils.clamp(Math.abs(heroState.velocity) / 1800, 0, 0.85)
    s.w = MathUtils.damp(s.w, calm * intro, 3, d)
    _pos.x += s.x * 0.7 * s.w
    _pos.y += -s.y * 0.35 * s.w
    _look.x += s.x * 0.25 * s.w

    camera.position.copy(_pos)
    camera.lookAt(_look.x, _pos.y, _look.z) // level camera: verticals stay vertical

    const aspect = size.width / Math.max(1, size.height)
    const vfov = 2 * Math.atan(Math.tan(MathUtils.degToRad(hfov) / 2) / aspect)
    camera.fov = Math.min(MathUtils.radToDeg(vfov), 72)
    camera.aspect = aspect
    camera.updateProjectionMatrix()

    // architectural lens shift (keeps converging verticals out of the shot)
    const sx = _lens.y * Math.min(1, aspect / 1.6)
    const sy = _lens.z
    const pm = camera.projectionMatrix.elements
    pm[8] += 2 * sx
    pm[9] += 2 * sy
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()

    // keep the CSS sky's horizon aligned with the 3D horizon
    const hz = (0.5 + sy) * 100
    if (Math.abs(hz - s.horizon) > 0.05) {
      s.horizon = hz
      document.documentElement.style.setProperty('--horizon', `${hz.toFixed(2)}%`)
    }
  })
  return null
}
