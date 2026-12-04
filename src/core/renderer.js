import { PCFSoftShadowMap, WebGLRenderer } from 'three'

export function createRenderer(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true })

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap

  return renderer
}
