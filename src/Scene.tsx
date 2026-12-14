import { useEffect, useRef, type PointerEvent } from 'react'
import { WIDTH, HEIGHT, ground, type Colony, type Point } from './simulation/colony'
import { Exhibit, selectAt, type Selection } from './simulation/exhibit'
import type { Settings } from './settings'

type Props = {
  colony: Colony; settings: Settings; selected: Selection | null; feeding: boolean;
  onSelect: (selection: Selection | null) => void; onFood: (x: number) => void;
  onZoom: (zoom: number) => void; onTick: () => void; cameraKey: number; target?: Point;
}
type Camera = { x: number; y: number; width: number; height: number; ratio: number }
const center = () => ({ x: WIDTH / 2, y: HEIGHT / 2, width: 1, height: 1, ratio: 1 })

function scaleOf(camera: Camera, zoom: number) {
  return Math.min(camera.width / WIDTH, camera.height / HEIGHT) * zoom
}
function world(camera: Camera, scale: number, x: number, y: number): Point {
  return { x: camera.x + (x - camera.width / 2) / scale, y: camera.y + (y - camera.height / 2) / scale }
}
function constrain(camera: Camera, zoom: number) {
  const s = scaleOf(camera, zoom)
  const x = Math.min(WIDTH / 2, camera.width / (2 * s))
  const y = Math.min(HEIGHT / 2, camera.height / (2 * s))
  camera.x = Math.min(WIDTH - x, Math.max(x, camera.x))
  camera.y = Math.min(HEIGHT - y, Math.max(y, camera.y))
}

export function Scene(props: Props) {
  const latest = useRef(props)
  latest.current = props
  const ref = useRef<HTMLCanvasElement>(null)
  const camera = useRef(center())
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const cursor = useRef<Point | null>(null)

  useEffect(() => {
    camera.current.x = props.target?.x ?? WIDTH / 2
    camera.current.y = props.target?.y ?? HEIGHT / 2
  }, [props.cameraKey, props.target])

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const exhibit = new Exhibit()
    const cam = camera.current
    const resize = () => {
      cam.width = Math.max(1, canvas.clientWidth)
      cam.height = Math.max(1, canvas.clientHeight)
      cam.ratio = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(cam.width * cam.ratio)
      canvas.height = Math.round(cam.height * cam.ratio)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const bounds = canvas.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      const current = latest.current.settings.zoom
      const zoom = Math.min(3.5, Math.max(1, current * Math.exp(-event.deltaY * .0017)))
      const before = world(cam, scaleOf(cam, current), x, y)
      const after = world(cam, scaleOf(cam, zoom), x, y)
      cam.x += before.x - after.x
      cam.y += before.y - after.y
      latest.current.onZoom(zoom)
    }
    canvas.addEventListener('wheel', wheel, { passive: false })
    let frame = 0
    let previous = performance.now()
    let lastTick = 0
    let renderKey = ''
    let lastSelection: Selection | null = null
    let lastColony: Colony | undefined
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const delta = Math.min(.05, Math.max(0, (now - previous) / 1000))
      previous = now
      if (document.hidden) return
      const { colony, settings, selected, feeding, onTick } = latest.current
      if (settings.speed) colony.step(delta * settings.speed)
      if (now - lastTick > 350) {
        lastTick = now
        onTick()
      }
      constrain(cam, settings.zoom)
      const marker = feeding ? cursor.current : null
      const key = [settings.view, settings.labels, settings.focus, cam.width, cam.height, cam.ratio, cam.x, cam.y, settings.zoom, colony.foods.length, marker?.x, marker?.y].join('|')
      if (settings.speed === 0 && key === renderKey && selected === lastSelection && colony === lastColony) return
      renderKey = key
      lastSelection = selected
      lastColony = colony
      const scale = scaleOf(cam, settings.zoom)
      ctx.setTransform(cam.ratio, 0, 0, cam.ratio, 0, 0)
      ctx.clearRect(0, 0, cam.width, cam.height)
      ctx.translate(cam.width / 2, cam.height / 2)
      ctx.scale(scale, scale)
      ctx.translate(-cam.x, -cam.y)
      const halfHeight = cam.height / (2 * scale)
      exhibit.draw(ctx, colony, settings.view, selected, settings.labels && !settings.focus, cam.y - halfHeight, cam.y + halfHeight)
      if (marker && marker.y >= 0 && marker.y < ground(marker.x) + 18 && marker.x >= 0 && marker.x <= WIDTH) {
        ctx.lineWidth = 1.8
        ctx.strokeStyle = '#efcf90'
        ctx.beginPath()
        ctx.arc(marker.x, ground(marker.x) - 8, 10, 0, Math.PI * 2)
        ctx.stroke()
      }
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('wheel', wheel)
      observer.disconnect()
    }
  }, [])

  function pointerPosition(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    return world(camera.current, scaleOf(camera.current, props.settings.zoom), event.clientX - bounds.left, event.clientY - bounds.top)
  }
  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0) return
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    cursor.current = pointerPosition(event)
    const pointer = drag.current
    if (!pointer || pointer.id !== event.pointerId || props.feeding) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (!pointer.moved && Math.hypot(dx, dy) < 4) return
    const scale = scaleOf(camera.current, props.settings.zoom)
    pointer.moved = true
    pointer.x = event.clientX
    pointer.y = event.clientY
    camera.current.x -= dx / scale
    camera.current.y -= dy / scale
  }
  function up(event: PointerEvent<HTMLCanvasElement>) {
    const pointer = drag.current
    drag.current = null
    if (!pointer || pointer.id !== event.pointerId || pointer.moved) return
    const point = pointerPosition(event)
    if (props.feeding) {
      if (point.x >= 0 && point.x <= WIDTH && point.y >= 0 && point.y <= ground(point.x) + 18) props.onFood(point.x)
      return
    }
    props.onSelect(selectAt(props.colony, point, scaleOf(camera.current, props.settings.zoom)))
  }
  return <canvas ref={ref} className={props.feeding ? 'scene-canvas feeding' : 'scene-canvas'}
    aria-label="Karınca yuvasının canlı kesiti"
    onPointerDown={down} onPointerMove={move} onPointerUp={up}
    onPointerCancel={() => { drag.current = null }}
    onPointerLeave={() => { cursor.current = null }} />
}
