import { WIDTH, HEIGHT, SURFACE, ground, seeded } from './colony'

type Brush = CanvasRenderingContext2D
type Hill = [number, number, number, number, number]
const horizon: Hill[] = [
  [75, 24, 59, 11, 0],
  [104, 20, 74, 23, 1.5],
  [124, 14, 39, 11, 3.6],
]

export function ellipse(ctx: Brush, x: number, y: number, rx: number, ry: number, angle = 0) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  ctx.fill()
}

function layers(ctx: Brush) {
  const sky = ctx.createLinearGradient(0, 0, 0, 175)
  sky.addColorStop(0, '#252c20')
  sky.addColorStop(.65, '#555a36')
  sky.addColorStop(1, '#898058')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, WIDTH, 185)

  const dawn = ctx.createRadialGradient(1035, 116, 7, 1035, 116, 410)
  dawn.addColorStop(0, 'rgba(255,210,125,.22)')
  dawn.addColorStop(1, 'rgba(255,210,125,0)')
  ctx.fillStyle = dawn
  ctx.fillRect(0, 0, WIDTH, 182)
  const shades = ['#545b3c', '#434b33', '#343c2a']
  horizon.forEach(([height, amp, freq, ripple, phase], index) => {
    ctx.fillStyle = shades[index]
    ctx.beginPath()
    ctx.moveTo(0, 200)
    for (let x = 0; x <= WIDTH; x += 5) {
      ctx.lineTo(x, height + Math.sin(x / (freq * 2.7) + phase) * amp + Math.sin(x / freq + phase) * ripple)
    }
    ctx.lineTo(WIDTH, 200)
    ctx.fill()
  })
}

const strata = [
  { y: SURFACE, dark: '#61432b', light: '#784c32' },
  { y: 255, dark: '#6b4933', light: '#583a29' },
  { y: 433, dark: '#63422f', light: '#4d3227' },
  { y: 578, dark: '#553829', light: '#37251f' },
]
function seam(x: number, i: number) {
  return i === 0 ? ground(x) : strata[i].y + 19 * Math.sin(x / 180 + i * 1.3) + 13 * Math.cos(x / 87 + i) + 5 * Math.sin(x / 37)
}

function geology(ctx: Brush) {
  strata.forEach((band, index) => {
    const grad = ctx.createLinearGradient(0, band.y - 25, WIDTH * .22, band.y + 260)
    grad.addColorStop(0, band.light)
    grad.addColorStop(1, band.dark)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(0, HEIGHT)
    for (let x = 0; x <= WIDTH; x += 3) ctx.lineTo(x, seam(x, index))
    ctx.lineTo(WIDTH, HEIGHT)
    ctx.fill()
    if (index > 0) {
      [1, 4, 10].forEach((offset, line) => {
        ctx.strokeStyle = ['#dba36c26', '#291c1755', '#ce99642e'][line]
        ctx.lineWidth = [2, 3, 1][line]
        ctx.beginPath()
        for (let x = 0; x <= WIDTH; x += 3) ctx.lineTo(x, seam(x, index) + offset + 2 * Math.sin(x / 17 + line))
        ctx.stroke()
      })
    }
  })

  const random = seeded(71235)
  for (let i = 0; i < 15500; i++) {
    const x = random() * WIDTH
    const y = 150 + random() * (HEIGHT - 150)
    if (y < ground(x) + 2) continue
    const radius = .4 + random() * random() * 5.6
    ctx.fillStyle = i % 2 ? `rgba(243,177,113,${random() * .16})` : `rgba(26,15,12,${random() * .42})`
    ellipse(ctx, x, y, radius * 1.5, radius * .62, random() - .5)
  }

  for (let i = 0; i < 175; i++) {
    const x = random() * WIDTH
    const y = ground(x) + 12 + random() * (HEIGHT - ground(x))
    const radius = 1.1 + 13 * random() ** 3
    const angle = random() * 3
    ctx.fillStyle = '#21171365'
    ellipse(ctx, x + 1, y + 2, radius * 1.14, radius * .64, angle)
    ctx.fillStyle = ['#95735966', '#be9a7061', '#85755b79', '#50362ea0'][i % 4]
    ellipse(ctx, x, y, radius, radius * .56, angle)
    ctx.fillStyle = '#d4b28b55'
    ellipse(ctx, x - radius * .16, y - radius * .22, radius * .62, radius * .19, angle)
  }
}

function roots(ctx: Brush, x: number, length: number, drift: number, seed: number) {
  const random = seeded(seed)
  const y = ground(x)
  ctx.lineCap = 'round'
  let previousX = x
  let previousY = y
  for (let i = 1; i <= 10; i++) {
    const progress = i / 10
    const nextX = x + drift * progress + (random() - .5) * (i + 5) * 2.1
    const nextY = y + progress * length
    const width = 5 * (1.1 - progress)
    ctx.strokeStyle = '#291e1697'
    ctx.lineWidth = width + 2.5
    ctx.beginPath()
    ctx.moveTo(previousX + 1, previousY)
    ctx.quadraticCurveTo(nextX + 3, previousY, nextX + 1, nextY)
    ctx.stroke()
    ctx.strokeStyle = i < 6 ? '#a37d466b' : '#a7855050'
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(previousX, previousY)
    ctx.quadraticCurveTo(nextX, previousY, nextX, nextY)
    ctx.stroke()
    if (i < 9) {
      const side = i % 2 ? -1 : 1
      ctx.strokeStyle = '#b08b565d'
      ctx.lineWidth = Math.max(.5, 2 - i / 6)
      ctx.beginPath()
      ctx.moveTo(nextX, nextY)
      ctx.bezierCurveTo(nextX + side * 20, nextY + 10, nextX + side * 16, nextY + 34, nextX + side * (25 + random() * 36), nextY + 48 + random() * 33)
      ctx.stroke()
    }
    previousX = nextX
    previousY = nextY
  }
}

function grasses(ctx: Brush) {
  const random = seeded(115)
  for (let x = 1; x < WIDTH; x += 2.1) {
    const y = ground(x)
    if (Math.abs(x - 695) < 33) continue
    const density = .65 + .32 * Math.sin(x / 38) + .16 * Math.sin(x / 19)
    ctx.strokeStyle = ['#66704a', '#474d31', '#9a8d57', '#76794a', '#393a25'][Math.floor(random() * 5)]
    const height = 3 + random() ** 2 * (density * 24)
    ctx.lineWidth = .6 + random() * 1.6
    ctx.beginPath()
    ctx.moveTo(x, y + 3)
    ctx.quadraticCurveTo(x, y - height * .55, x + (random() - .5) * height, y - height)
    ctx.stroke()
  }
  for (const [x, height, spread] of [[63, 68, 48], [191, 43, 27], [515, 54, 46], [847, 49, 37], [1340, 76, 51], [1397, 48, 21]]) {
    const y = ground(x)
    for (let i = 0; i < 11; i++) {
      const dx = (random() - .5) * spread * 2
      const dy = (random() * .8 + .2) * height
      ctx.fillStyle = ['#676b43', '#62643c', '#858456', '#494f34', '#9c8a50'][i % 5]
      ctx.beginPath()
      ctx.moveTo(x + dx * .15, y + 2)
      ctx.quadraticCurveTo(x + dx * .12, y - dy * .75, x + dx, y - dy)
      ctx.quadraticCurveTo(x + dx * .42, y - dy * .59, x + dx * .15 + 4, y + 2)
      ctx.fill()
    }
  }
  for (const [x, size] of [[122, 18], [330, 9], [573, 13], [653, 7], [791, 15], [969, 8], [1280, 17]]) {
    const y = ground(x)
    ctx.fillStyle = '#221c1480'
    ellipse(ctx, x + 2, y, size * 1.32, size * .35)
    const gradient = ctx.createLinearGradient(x, y - size, x + size / 3, y)
    gradient.addColorStop(0, '#a09577')
    gradient.addColorStop(1, '#51483b')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.moveTo(x - size, y)
    ctx.lineTo(x - size * .79, y - size * .49)
    ctx.lineTo(x - size * .25, y - size * .71)
    ctx.lineTo(x + size * .43, y - size * .59)
    ctx.lineTo(x + size, y - size * .17)
    ctx.quadraticCurveTo(x + size * .6, y + size * .23, x - size, y)
    ctx.fill()
  }
}

export function createTerrain() {
  const layer = document.createElement('canvas')
  layer.width = WIDTH
  layer.height = HEIGHT
  const ctx = layer.getContext('2d')!
  layers(ctx)
  geology(ctx)
  roots(ctx, 73, 260, 73, 31)
  roots(ctx, 504, 146, -36, 91)
  roots(ctx, 859, 118, -28, 140)
  roots(ctx, 1330, 414, -90, 19)
  roots(ctx, 1402, 215, -15, 33)
  grasses(ctx)

  const shade = ctx.createRadialGradient(WIDTH * .53, HEIGHT * .36, 318, WIDTH * .51, HEIGHT * .47, 850)
  shade.addColorStop(0, '#20160e00')
  shade.addColorStop(1, '#21171398')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  return layer
}
