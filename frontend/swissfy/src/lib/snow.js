export const BIN = 3

const DEPTH = 7
const CORNER_REACH = 0.8
const WINTER_MONTHS = new Set([11, 0, 1])
const SPREAD = [
  [0, 1],
  [-1, 0.5],
  [1, 0.5],
  [-2, 0.2],
  [2, 0.2],
]

export function snowSeason(date) {
  return WINTER_MONTHS.has(date.getMonth())
}

export function cornerRadius(el, { width, height }) {
  const radius = Number.parseFloat(getComputedStyle(el).borderTopLeftRadius)
  return Math.min(radius, width / 2, height / 2)
}

export function surfaceOf({ left, right, top }, radius) {
  const inset = radius * (1 - CORNER_REACH)
  return {
    left: left + inset,
    right: right - inset,
    at: (x) => {
      const dx = Math.max(left + radius - x, x - right + radius, 0)
      return top + radius - Math.sqrt(Math.max(radius * radius - dx * dx, 0))
    },
  }
}

export function settle(bins, index, amount) {
  for (const [offset, share] of SPREAD) {
    const at = index + offset
    if (at >= 0 && at < bins.length) bins[at] = Math.min(bins[at] + amount * share, DEPTH)
  }
}

export function land(piles, { x, y }, fall, amount) {
  return piles.some(({ surface, bins }) => {
    if (x < surface.left || x >= surface.right) return false
    const bin = Math.floor((x - surface.left) / BIN)
    const top = surface.at(x) - bins[bin]
    if (y < top || y - fall > top + 2) return false
    settle(bins, bin, amount)
    return true
  })
}

export function resample(bins, count) {
  const next = new Float32Array(count)
  if (!bins) return next
  for (let index = 0; index < count; index += 1)
    next[index] = bins[Math.floor((index / count) * bins.length)]
  return next
}

export function crumble(surface, bins) {
  const step = (surface.right - surface.left) / bins.length
  return [...bins.entries()].flatMap(([index, height]) => {
    const x = surface.left + (index + 0.5) * step
    return Array.from({ length: Math.floor(height / 2) }, (_, layer) => ({
      x: x + (Math.random() - 0.5) * step,
      y: surface.at(x) - layer * 2 - 1,
      radius: 1 + Math.random() * 1.4,
      speed: Math.random() * 30,
      drift: (Math.random() - 0.5) * 30,
    }))
  })
}

export function spawnFlake(width, height, anywhere = false) {
  const radius = 1 + Math.random() * 2.2
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -radius - Math.random() * 40,
    radius,
    speed: 22 + radius * 14 + Math.random() * 12,
    sway: 8 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.55 + Math.random() * 0.4,
  }
}

export function flakeSprite(pixelRatio) {
  const size = 16 * pixelRatio
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgb(255 255 255)')
  gradient.addColorStop(0.55, 'rgb(255 255 255)')
  gradient.addColorStop(0.7, 'rgb(150 170 190 / 0.35)')
  gradient.addColorStop(1, 'rgb(150 170 190 / 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  return canvas
}

export function drawPile(context, surface, bins) {
  if (!bins.some((height) => height > 0.3)) return
  const step = (surface.right - surface.left) / bins.length
  const xs = [...bins.keys()].map((index) => surface.left + (index + 0.5) * step)
  context.beginPath()
  context.moveTo(surface.left, surface.at(surface.left))
  for (const [index, x] of xs.entries()) context.lineTo(x, surface.at(x) - bins[index])
  context.lineTo(surface.right, surface.at(surface.right))
  for (const [index, x] of [...xs.entries()].toReversed())
    context.lineTo(x, surface.at(x) + Math.min(bins[index], 1.5))
  context.closePath()
  context.fill()
  context.stroke()
}
