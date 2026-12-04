import { Color, Scene } from 'three'

export function createScene() {
  const scene = new Scene()
  scene.background = new Color('#0b0b0f')
  return scene
}
