import { Color, Scene } from 'three'
import { CONFIG } from '../config.js'

export function createScene() {
  const scene = new Scene()
  scene.background = new Color(CONFIG.scene.background)
  return scene
}
