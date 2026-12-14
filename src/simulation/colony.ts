export type Point = { x: number; y: number }
export type Trait = 'entrance' | 'passage' | 'queen' | 'nursery' | 'food' | 'rest' | 'dig'
export type Chamber = Point & { id: string; kind: Trait; rx: number; ry: number; level: number }
export type Tunnel = { a: string; b: string; bend: Point; width: number }
export type Preset = 'starter' | 'growing' | 'large' | 'focus' | 'documentary'
export type Activity = 'scout' | 'carrying' | 'nurse' | 'digging' | 'patrol' | 'queen'
export type Food = Point & { id: number; count: number; kind: number }
type Role = 'forager' | 'nurse' | 'miner' | 'roamer'
type Segment = { from: Point; to: Point; bend?: Point; length: number }
export type Ant = Point & {
  id: number; role: Role; activity: Activity; node: string; target: string;
  angle: number; phase: number; size: number; speed: number; wait: number;
  route: Segment[]; progress: number; foodId?: number; cargo?: number;
}

export const WIDTH = 1440
export const HEIGHT = 760
export const SURFACE = 164
export const ground = (x: number) => SURFACE + 6 * Math.sin(x / 124) + 3 * Math.sin(x / 51 + .9) + 2 * Math.cos(x / 29)
export const info: Record<Trait, { name: string; color: string; description: string }> = {
  entrance: { name: 'Yuva girişi', color: '#c6aa79', description: 'Yüzeyden yuvaya açılan ana geçit.' },
  passage: { name: 'Bağlantı', color: '#c6aa79', description: 'Odalar arasındaki trafik bu geçitten akar.' },
  queen: { name: 'Kraliçe odası', color: '#d7a475', description: 'Kraliçe burada kalır ve koloninin yeni yumurtalarını üretir.' },
  nursery: { name: 'Larva odası', color: '#e0c594', description: 'Bakıcı işçiler, yumurta ve larvaların gelişimi için besin taşır.' },
  food: { name: 'Yiyecek deposu', color: '#b9ba83', description: 'Toplayıcıların yüzeyden getirdiği besin burada birikir.' },
  rest: { name: 'Dinlenme odası', color: '#aab198', description: 'İşçiler görev aralarında bu odada kısa süre bekler.' },
  dig: { name: 'Kazı alanı', color: '#c48a5e', description: 'İşçiler yeni bağlantılar için bu bölgede toprağı gevşetir.' },
}
export const chambers: Chamber[] = [
  { id: 'entrance', kind: 'entrance', x: 695, y: ground(695) - 3, rx: 28, ry: 8, level: 0 },
  { id: 'fork', kind: 'passage', x: 734, y: 295, rx: 23, ry: 15, level: 0 },
  { id: 'food', kind: 'food', x: 397, y: 335, rx: 100, ry: 34, level: 0 },
  { id: 'nursery', kind: 'nursery', x: 1018, y: 397, rx: 91, ry: 38, level: 0 },
  { id: 'rest', kind: 'rest', x: 506, y: 505, rx: 76, ry: 29, level: 0 },
  { id: 'queen', kind: 'queen', x: 761, y: 606, rx: 117, ry: 48, level: 0 },
  { id: 'dig', kind: 'dig', x: 1010, y: 604, rx: 43, ry: 19, level: 0 },
  { id: 'west', kind: 'food', x: 224, y: 471, rx: 69, ry: 25, level: 1 },
  { id: 'east', kind: 'rest', x: 1216, y: 522, rx: 68, ry: 32, level: 1 },
  { id: 'deep', kind: 'nursery', x: 1181, y: 670, rx: 76, ry: 25, level: 2 },
  { id: 'lower', kind: 'rest', x: 368, y: 649, rx: 70, ry: 27, level: 2 },
  { id: 'reserve', kind: 'food', x: 216, y: 595, rx: 68, ry: 25, level: 3 },
]
const tunnel = (a: string, b: string, x: number, y: number, width: number): Tunnel =>
  ({ a, b, bend: { x, y }, width })
export const tunnels = [
  tunnel('entrance', 'fork', 667, 233, 31),
  tunnel('fork', 'food', 553, 234, 32),
  tunnel('fork', 'nursery', 905, 314, 31),
  tunnel('food', 'rest', 431, 469, 30),
  tunnel('fork', 'queen', 797, 455, 34),
  tunnel('rest', 'queen', 658, 534, 29),
  tunnel('nursery', 'dig', 1088, 505, 26),
  tunnel('queen', 'dig', 899, 655, 25),
  tunnel('food', 'west', 234, 348, 25),
  tunnel('nursery', 'east', 1228, 421, 28),
  tunnel('dig', 'deep', 1094, 657, 23),
  tunnel('rest', 'lower', 376, 551, 25),
  tunnel('lower', 'reserve', 255, 674, 23),
]
export const phases = ['Başlangıç', 'Gelişen', 'Olgun', 'Büyük']
export const presets: Record<Preset, string> = {
  starter: 'Başlangıç kolonisi', growing: 'Gelişen koloni', large: 'Büyük koloni',
  focus: 'Odak deneyimi', documentary: 'Yavaş belgesel',
}
export const chamberById = Object.fromEntries(chambers.map(chamber => [chamber.id, chamber]))
export const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function curve(a: Point, b: Point, t: number, bend?: Point): Point {
  if (!bend) return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  const u = 1 - t
  return { x: u * u * a.x + 2 * u * t * bend.x + t * t * b.x, y: u * u * a.y + 2 * u * t * bend.y + t * t * b.y }
}

function segment(from: Point, to: Point, bend?: Point): Segment {
  let length = 0
  let previous = from
  for (let i = 1; i <= 8; i++) {
    const next = curve(from, to, i / 8, bend)
    length += Math.hypot(next.x - previous.x, next.y - previous.y)
    previous = next
  }
  return { from, to, bend, length }
}

function surfaceRoute(from: Point, to: Point) {
  const steps = Math.ceil(Math.abs(to.x - from.x) / 48)
  const route: Segment[] = []
  let previous = from
  for (let step = 1; step <= steps; step++) {
    const x = from.x + (to.x - from.x) * step / steps
    const next = step === steps ? to : { x, y: ground(x) - 8 }
    route.push(segment(previous, next))
    previous = next
  }
  return route
}

export class Colony {
  ants: Ant[] = []
  foods: Food[] = []
  eggs: number[] = []
  time = 0
  stock: number
  level: number
  delivered = 0
  dig = 0
  private lastEgg = 0
  private lastFood = 0
  private nextId = 0
  private nextFood = 0

  constructor(preset: Preset) {
    this.level = preset === 'large' ? 3 : preset === 'growing' || preset === 'focus' ? 1 : 0
    this.stock = [12, 32, 46, 62][this.level]
    this.eggs = Array.from({ length: 6 + this.level * 3 }, (_, i) => 58 + i * 17)
    for (let i = 0; i < [24, 43, 58, 79][this.level]; i++) this.spawn(false)
    this.spawn(true)
    for (const x of [270, 445, 905, 1120, 1230]) this.addFood(x)
    for (const ant of this.ants) {
      if (ant.activity === 'queen') continue
      this.assign(ant)
      this.advance(ant, Math.random() * 4)
    }
  }

  get rooms() {
    return chambers.filter(room => room.level <= this.level && room.kind !== 'passage' && room.kind !== 'entrance')
  }

  get excavation() {
    if (this.level >= 3) return 0
    return Math.min(1, Math.max(0, (this.dig - this.level * 6) / 6))
  }

  addFood(x: number) {
    if (this.foods.length >= 28) return false
    const place = Math.min(WIDTH - 35, Math.max(35, x))
    this.foods.push({ id: ++this.nextFood, x: place, y: ground(place) - 7, count: 4 + Math.floor(Math.random() * 5), kind: this.nextFood % 3 })
    return true
  }

  private spawn(queen: boolean) {
    const node = queen ? chamberById.queen : pick(this.rooms)
    this.ants.push({
      id: ++this.nextId, x: node.x + (Math.random() - .5) * node.rx, y: node.y + (Math.random() - .5) * node.ry * .55,
      node: node.id, target: node.id, role: pick(['forager', 'forager', 'nurse', 'miner', 'roamer']),
      activity: queen ? 'queen' : 'patrol', angle: Math.random() * 6, phase: Math.random() * 6,
      size: queen ? 2.8 : .88 + Math.random() * .31, speed: 42 + Math.random() * 24, wait: Math.random() * 2,
      route: [], progress: 0,
    })
  }

  private path(from: string, to: string) {
    const pending = [from]
    const previous = new Map<string, { id: string; edge: Tunnel }>()
    for (const id of pending) {
      if (id === to) break
      for (const edge of tunnels) {
        const next = edge.a === id ? edge.b : edge.b === id ? edge.a : ''
        if (!next || next === from || previous.has(next) || chamberById[next].level > this.level) continue
        previous.set(next, { id, edge })
        pending.push(next)
      }
    }
    const route: Segment[] = []
    for (let at = to; previous.has(at);) {
      const item = previous.get(at)!
      route.unshift(segment(chamberById[item.id], chamberById[at], item.edge.bend))
      at = item.id
    }
    return route
  }

  private send(ant: Ant, to: string, tail: Segment[] = [], prefix: Segment[] = []) {
    const route = prefix.length ? prefix : [segment({ x: ant.x, y: ant.y }, chamberById[ant.node])]
    route.push(...this.path(ant.node, to), ...tail)
    if (!tail.length) {
      const room = chamberById[to]
      route.push(segment(room, { x: room.x + (Math.random() - .5) * room.rx * 1.25, y: room.y + (Math.random() - .5) * room.ry * .68 }))
    }
    ant.route = route
    ant.target = to
    ant.progress = 0
  }

  private assign(ant: Ant) {
    if (ant.role === 'forager' && this.foods.length && Math.random() < .84) {
      const food = pick(this.foods)
      ant.activity = 'scout'
      ant.foodId = food.id
      this.send(ant, 'entrance', surfaceRoute(chamberById.entrance, food))
    } else if (ant.role === 'nurse') {
      ant.activity = 'nurse'
      this.send(ant, pick(this.rooms.filter(room => room.kind === 'nursery' || room.kind === 'queen')).id)
    } else if (ant.role === 'miner') {
      ant.activity = 'digging'
      this.send(ant, 'dig')
    } else {
      ant.activity = 'patrol'
      this.send(ant, pick(this.rooms).id)
    }
  }

  private arrive(ant: Ant) {
    ant.node = ant.target
    if (ant.activity === 'scout') {
      const food = this.foods.find(item => item.id === ant.foodId)
      if (food) {
        ant.cargo = food.kind
        if (--food.count === 0) this.foods = this.foods.filter(item => item !== food)
      }
      ant.activity = food ? 'carrying' : 'patrol'
      this.send(ant, 'food', [], surfaceRoute({ x: ant.x, y: ant.y }, chamberById.entrance))
      return
    }
    if (ant.activity === 'carrying') {
      this.stock++
      this.delivered++
      ant.cargo = undefined
      ant.activity = 'patrol'
    } else if (ant.activity === 'digging') {
      this.dig += 1
    }
    ant.wait = ant.activity === 'digging' ? 3 + Math.random() * 3 : 1 + Math.random() * 5
  }

  private advance(ant: Ant, dt: number) {
    if (ant.wait > 0) {
      ant.wait -= dt
      return
    }
    if (!ant.route.length) {
      this.assign(ant)
      return
    }
    let travel = dt * ant.speed
    while (ant.route.length && travel > 0) {
      const leg = ant.route[0]
      const step = Math.min(travel, Math.max(0, leg.length - ant.progress))
      ant.progress += step
      travel -= step
      const t = leg.length ? ant.progress / leg.length : 1
      const next = curve(leg.from, leg.to, t, leg.bend)
      if (Math.hypot(next.x - ant.x, next.y - ant.y) > .00001) {
        const desired = Math.atan2(next.y - ant.y, next.x - ant.x)
        const turn = Math.atan2(Math.sin(desired - ant.angle), Math.cos(desired - ant.angle))
        ant.angle += turn * Math.min(1, dt * 13)
      }
      ant.x = next.x
      ant.y = next.y
      if (t < 1) break
      ant.route.shift()
      ant.progress = 0
      if (!ant.route.length) {
        this.arrive(ant)
        break
      }
    }
  }

  step(dt: number) {
    if (dt <= 0) return
    this.time += dt
    for (const ant of this.ants) {
      ant.phase += dt * (ant.wait > 0 ? 2 : 16)
      if (ant.activity !== 'queen') this.advance(ant, dt)
    }
    const ready = this.eggs.filter(egg => egg <= this.time)
    if (ready.length && this.stock >= 2 && this.ants.length < 135) {
      this.eggs.splice(this.eggs.indexOf(ready[0]), 1)
      this.stock -= 2
      this.spawn(false)
    }
    if (this.time >= this.lastEgg + 24 && this.eggs.length < 27 && this.stock > 3) {
      this.lastEgg = this.time
      this.stock--
      this.eggs.push(this.time + 83)
    }
    if (this.time > this.lastFood + 32 && this.foods.length < 5) {
      this.lastFood = this.time
      const x = (Math.random() > .5 ? 845 : 130) + Math.random() * 435
      this.addFood(x)
    }
    if (this.level < 3 && this.dig >= (this.level + 1) * 6 && this.delivered >= (this.level + 1) * 8) this.level++
  }
}
