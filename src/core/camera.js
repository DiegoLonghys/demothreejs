import { PerspectiveCamera } from 'three'
import { CONFIG } from '../config.js'

export function createCamera() {
  const { fov, near, far, position, target } = CONFIG.camera

  const camera = new PerspectiveCamera(
    fov,
    window.innerWidth / window.innerHeight,
    near,
    far
  )

  camera.position.fromArray(position)
  camera.lookAt(...target)

  return camera
}
