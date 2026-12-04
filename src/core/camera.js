import { PerspectiveCamera } from 'three'

export function createCamera() {
  const camera = new PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  )

  camera.position.set(3, 2, 3)
  camera.lookAt(0, 0, 0)

  return camera
}
