import { Chamber, Colony, Ant, Food, Point, Tunnel, WIDTH, HEIGHT, chamberById, curve, info, seeded, tunnels } from './colony'
import { createTerrain, ellipse } from './terrain'

export type View = 'natural' | 'observation' | 'night' | 'documentary'
export type Selection = { type: 'ant'; id: number } | { type: 'room'; id: string }
export const foodColors = ['#b98b56', '#afb765', '#bd715c']
type Brush = CanvasRenderingContext2D

function roomShape(ctx: Brush, room: Chamber, scale = 1) {
  const random = seeded(room.x)
  const points = Array.from({ length: 30 }, (_, i) => {
    const direction = i / 30 * Math.PI * 2
    const radius = (.91 + .13 * Math.sin(i * .67) + random() * .14) * scale
    return { x: room.x + Math.cos(direction) * room.rx * radius, y: room.y + Math.sin(direction) * room.ry * radius }
  })
  ctx.beginPath()
  const last = points[points.length - 1]
  ctx.moveTo((last.x + points[0].x) / 2, (last.y + points[0].y) / 2)
  points.forEach((p, i) => {
    const next = points[(i + 1) % points.length]
    ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) / 2, (p.y + next.y) / 2)
  })
  ctx.closePath()
}

function tunnelShape(ctx: Brush, edge: Tunnel, width: number) {
  const a = chamberById[edge.a]
  const b = chamberById[edge.b]
  const samples = Array.from({ length: 45 }, (_, i) => {
    const progress = i / 44
    const point = curve(a, b, progress, edge.bend)
    const tangent = { x: (edge.bend.x - a.x) * (1 - progress) + (b.x - edge.bend.x) * progress,
      y: (edge.bend.y - a.y) * (1 - progress) + (b.y - edge.bend.y) * progress }
    const length = Math.hypot(tangent.x, tangent.y)
    return { point, normal: { x: -tangent.y / length, y: tangent.x / length }, i }
  })
  ctx.beginPath()
  for (const side of [1, -1]) {
    for (const { point, normal, i } of side === 1 ? samples : [...samples].reverse()) {
      const radius = (edge.width + width) / 2 + 1.5 * Math.sin(i * .61 + a.x * side) + 1.1 * Math.sin(i * 1.83 + side)
      ctx.lineTo(point.x + normal.x * radius * side, point.y + normal.y * radius * side)
    }
  }
  ctx.closePath()
}

function makeBurrow(colony: Colony) {
  const layer = document.createElement('canvas')
  layer.width = WIDTH
  layer.height = HEIGHT
  const ctx = layer.getContext('2d')!
  const edges = tunnels.filter(edge => Math.max(chamberById[edge.a].level, chamberById[edge.b].level) <= colony.level)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const bands = [
    { color: '#bb8a5f6e', width: 16, dy: 5, scale: 1.17 },
    { color: '#34251c', width: 10, dy: 0, scale: 1.08 },
    { color: '#201911', width: 4, dy: -2, scale: 1.015 },
    { color: '#35271d', width: 0, dy: 0, scale: 1 },
    { color: '#493023', width: -9, dy: 3, scale: .86 },
  ]
  for (const { color, width, dy, scale } of bands) {
    ctx.save()
    ctx.translate(0, dy)
    ctx.strokeStyle = ctx.fillStyle = color
    for (const edge of edges) {
      tunnelShape(ctx, edge, width)
      ctx.fill()
    }
    for (const room of colony.rooms) {
      roomShape(ctx, room, scale)
      ctx.fill()
    }
    ctx.restore()
  }

  for (const edge of edges) {
    const a = chamberById[edge.a]
    const b = chamberById[edge.b]
    const random = seeded(a.x + b.x)
    ctx.save()
    tunnelShape(ctx, edge, 1)
    ctx.clip()
    for (let i = 0; i < 320; i++) {
      const point = curve(a, b, random(), edge.bend)
      const x = point.x + (random() - .5) * edge.width * 1.7
      const y = point.y + (random() - .5) * edge.width * 1.7
      ctx.fillStyle = i % 2 ? '#d29c6450' : '#25171366'
      ellipse(ctx, x, y, .4 + 1.5 * random(), .4 + .7 * random(), random() * 3)
    }
    ctx.restore()
  }

  for (const room of colony.rooms) {
    ctx.save()
    roomShape(ctx, room, .99)
    ctx.clip()
    const glow = ctx.createRadialGradient(room.x, room.y + room.ry * .15, 3, room.x, room.y, room.rx * .98)
    glow.addColorStop(0, room.kind === 'queen' ? '#99624273' : room.kind === 'food' ? '#9b8a5460' : '#95745364')
    glow.addColorStop(1, '#261b1633')
    ctx.fillStyle = glow
    ctx.fillRect(room.x - room.rx * 1.3, room.y - room.ry * 1.3, room.rx * 2.6, room.ry * 2.6)
    const random = seeded(room.y)
    for (let i = 0; i < 185; i++) {
      const x = room.x + (random() * 2 - 1) * room.rx
      const y = room.y + (random() * 2 - 1) * room.ry
      ctx.fillStyle = i % 2 ? '#d39d693c' : '#22160e88'
      ellipse(ctx, x, y, .4 + random() * 2.7, .5 + random() * .65, random())
    }
    ctx.restore()
  }
  const mouth = chamberById.entrance
  ctx.fillStyle = '#211a12'
  ellipse(ctx, mouth.x - 4, mouth.y - 4, 33, 9, -.08)
  return layer
}

function drawFood(ctx: Brush, food: Food) {
  const random = seeded(food.id * 729)
  for (let i = 0; i < food.count; i++) {
    const x = food.x + (random() - .5) * (18 + food.count * 2)
    const y = food.y + (random() - .5) * 6
    const r = 2 + random() * 3.7
    ctx.fillStyle = '#261d14a0'
    ellipse(ctx, x + 1, y + 2, r * 1.2, r * .66)
    ctx.fillStyle = foodColors[food.kind]
    ellipse(ctx, x, y, r, r * .62, random())
    ctx.fillStyle = '#ead49a75'
    ellipse(ctx, x - 1, y - 1, r * .5, r * .18)
  }
}

function drawAnt(ctx: Brush, ant: Ant) {
  ctx.save()
  ctx.translate(ant.x, ant.y)
  ctx.rotate(ant.angle)
  ctx.scale(ant.size, ant.size)
  ctx.fillStyle = '#20150b70'
  ellipse(ctx, -2, 2, 10, 5)
  ctx.lineCap = 'round'
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 3; i++) {
      const stride = Math.sin(ant.phase + i * 2.2 + side) * 1.9
      const x = -2 + i * 2
      ctx.strokeStyle = '#2d1b12'
      ctx.lineWidth = 1.65
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + i - 1, side * (5.2 + i * .25))
      ctx.lineTo(x + (i - 1) * 4 + stride, side * (7 - i * .35))
      ctx.stroke()
      ctx.lineWidth = .65
      ctx.strokeStyle = '#b0845bbf'
      ctx.stroke()
    }
    ctx.strokeStyle = '#b0845b'
    ctx.lineWidth = .8
    ctx.beginPath()
    ctx.moveTo(4, side * 1.5)
    ctx.quadraticCurveTo(8, side * 4.5, 10 + Math.sin(ant.phase * .5), side * 4)
    ctx.stroke()
  }
  ctx.fillStyle = '#241a13'
  ellipse(ctx, -5.6, 0, 4.7, ant.activity === 'queen' ? 3.6 : 3)
  ellipse(ctx, -.1, 0, 2.35, 1.95)
  ellipse(ctx, 3.6, 0, 2.85, 2.5)
  ctx.fillStyle = ant.activity === 'queen' ? '#b87856' : '#966243'
  ellipse(ctx, -6, -.75, 3.15, 1.25)
  ellipse(ctx, 3.6, -.6, 1.55, .72)
  ctx.fillStyle = '#dfad776b'
  ellipse(ctx, -7, -1.3, 1.35, .5)
  if (ant.cargo !== undefined) {
    ctx.fillStyle = foodColors[ant.cargo]
    ellipse(ctx, 9.1, .25, 3.8, 2.15, -.2)
  }
  ctx.restore()
}

function tag(ctx: Brush, x: number, y: number, name: string, color: string, strong: boolean) {
  ctx.save()
  ctx.font = '600 15px "Segoe UI", sans-serif'
  ctx.textBaseline = 'middle'
  const width = ctx.measureText(name).width + 39
  ctx.beginPath()
  ctx.roundRect(x - width / 2, y, width, 27, 5)
  ctx.fillStyle = strong ? '#191912f2' : '#241b14ba'
  ctx.strokeStyle = strong ? color : '#ffc78631'
  ctx.lineWidth = 1
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = color
  ellipse(ctx, x - width / 2 + 13, y + 13.5, 3, 3)
  ctx.fillStyle = '#f1dfc2'
  ctx.fillText(name, x - width / 2 + 23, y + 13.5)
  ctx.restore()
}

export class Exhibit {
  private terrain = createTerrain()
  private burrow?: HTMLCanvasElement
  private lastColony?: Colony
  private level = -1
  draw(ctx: Brush, colony: Colony, view: View, selected: Selection | null, showLabels: boolean, top: number, bottom: number) {
    if (this.lastColony !== colony || this.level !== colony.level) {
      this.burrow = makeBurrow(colony)
      this.lastColony = colony
      this.level = colony.level
    }
    if (top < 0) ctx.drawImage(this.terrain, 0, 0, WIDTH, 1, 0, top, WIDTH, 1 - top)
    if (bottom > HEIGHT) {
      const depth = Math.min(184, bottom - HEIGHT)
      ctx.save()
      ctx.translate(0, bottom)
      ctx.scale(1, -1)
      ctx.drawImage(this.terrain, 0, HEIGHT - depth, WIDTH, depth, 0, 0, WIDTH, bottom - HEIGHT + 1)
      ctx.restore()
    }
    ctx.drawImage(this.terrain, 0, 0)
    if (colony.excavation > 0) {
      ctx.save()
      ctx.lineCap = 'round'
      for (const edge of tunnels.filter(edge => chamberById[edge.b].level === colony.level + 1)) {
        const origin = chamberById[edge.a]
        const destination = chamberById[edge.b]
        const reach = .22 + colony.excavation * .63
        ctx.beginPath()
        ctx.moveTo(origin.x, origin.y)
        for (let i = 1; i <= 16; i++) {
          const point = curve(origin, destination, i / 16 * reach, edge.bend)
          ctx.lineTo(point.x, point.y)
        }
        ctx.lineWidth = edge.width * .73
        ctx.strokeStyle = '#a978555d'
        ctx.stroke()
        ctx.lineWidth = edge.width * .51
        ctx.strokeStyle = '#3c2a20'
        ctx.stroke()
      }
      ctx.restore()
    }
    ctx.drawImage(this.burrow!, 0, 0)

    if (view === 'night') {
      ctx.fillStyle = '#121d3e62'
      ctx.fillRect(0, Math.min(0, top), WIDTH, Math.max(HEIGHT, bottom) - Math.min(0, top))
    } else if (view === 'observation') {
      ctx.fillStyle = '#14281b55'
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      ctx.strokeStyle = '#b8c39425'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x < WIDTH; x += 48) { ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT) }
      for (let y = 0; y < HEIGHT; y += 48) { ctx.moveTo(0, y); ctx.lineTo(WIDTH, y) }
      ctx.stroke()
    }

    for (const food of colony.foods) drawFood(ctx, food)
    for (const room of colony.rooms) {
      const { x, y } = room
      const random = seeded(room.x + 304)
      if (room.kind === 'food' || room.kind === 'nursery') {
        const count = room.kind === 'food' ? Math.min(Math.ceil(colony.stock / (room.id === 'food' ? 2 : 6)), 36) : Math.ceil(colony.eggs.length / (room.id === 'nursery' ? 1 : 3))
        for (let i = 0; i < count; i++) {
          const dx = x + (random() - .64) * room.rx * 1.35
          const dy = y + (random() - .46) * room.ry * .83
          const r = 1.9 + random() * 2.9
          ctx.fillStyle = '#24150fbb'
          ellipse(ctx, dx + 1, dy + 1, r + 1, r * .66, -.3)
          ctx.fillStyle = room.kind === 'food' ? foodColors[i % 3] : (i % 3 ? '#d4bc8e' : '#ac9874')
          ellipse(ctx, dx, dy, r, r * .63, -.3)
        }
      } else if (room.kind === 'dig') {
        const digging = colony.ants.some(ant => ant.activity === 'digging' && ant.node === 'dig' && ant.wait > 0)
        for (let i = 0; i < 22; i++) {
          const rise = digging ? (colony.time * (i % 3 + 1) * 21 + i * 7) % 22 : 0
          const dx = x + random() * 31 - 12 + rise * .41
          const dy = y + random() * 13 - rise
          ctx.fillStyle = i % 3 ? '#be905d68' : '#dfac70ae'
          ellipse(ctx, dx, dy, 1.5 + random(), 1)
        }
      }
    }
    for (const ant of colony.ants) drawAnt(ctx, ant)
    const selectedRoom = selected?.type === 'room' ? chamberById[selected.id] : undefined
    const selectedAnt = selected?.type === 'ant' ? colony.ants.find(ant => ant.id === selected.id) : undefined
    if (showLabels) {
      for (const room of colony.rooms) {
        if ((view === 'documentary' && room.kind !== 'queen') || (view !== 'observation' && room.level > 0)) continue
        tag(ctx, room.x, room.y + room.ry + 13, info[room.kind].name, info[room.kind].color, room === selectedRoom)
      }
    }
    if (selectedRoom) {
      const color = info[selectedRoom.kind].color
      roomShape(ctx, selectedRoom, 1.14)
      ctx.lineWidth = 1.7
      ctx.strokeStyle = color
      ctx.stroke()
      if (!showLabels || view === 'documentary' || selectedRoom.level > 0) {
        tag(ctx, selectedRoom.x, selectedRoom.y + selectedRoom.ry + 13, info[selectedRoom.kind].name, color, true)
      }
    }
    if (selectedAnt) {
      ctx.beginPath()
      ctx.arc(selectedAnt.x, selectedAnt.y, 13 * Math.sqrt(selectedAnt.size), 0, 2 * Math.PI)
      ctx.lineWidth = 1.6
      ctx.strokeStyle = '#ead4a4'
      ctx.stroke()
      tag(ctx, selectedAnt.x, selectedAnt.y + 23, selectedAnt.activity === 'queen' ? 'Kraliçe' : 'İşçi ' + selectedAnt.id, '#ead4a4', true)
    }
    for (let i = 0; i < 22; i++) {
      const x = (i * 137.6 + colony.time * (2 + i % 4)) % WIDTH
      const y = 33 + i * 7 % 105 + Math.sin(colony.time * .4 + i) * 8
      ctx.fillStyle = i % 3 ? '#e0c88942' : '#f6dd9a83'
      ellipse(ctx, x, y, 1 + i % 3 * .3, 1)
    }
  }
}

export function selectAt(colony: Colony, point: Point, scale: number): Selection | null {
  const ant = colony.ants.map(item => ({ item, distance: Math.hypot(item.x - point.x, item.y - point.y) }))
    .filter(entry => entry.distance < Math.max(9, 9 / scale) * Math.sqrt(entry.item.size))
    .sort((a, b) => a.distance - b.distance)[0]?.item
  if (ant) return { type: 'ant', id: ant.id }
  const room = colony.rooms.find(room => ((point.x - room.x) / (room.rx * 1.06)) ** 2 + ((point.y - room.y) / (room.ry + 29)) ** 2 < 1)
  return room ? { type: 'room', id: room.id } : null
}
