import { useEventListener, useNow, useRafFn } from '@vueuse/core'
import { computed, reactive } from 'vue'
import { reducedMotion } from '@/lib/browser.js'
import { drawPile, flakeSprite, land, snowSeason, spawnFlake } from '@/lib/snow.js'
import { abandonedCrumbs, visiblePiles } from '@/lib/snowLedges.js'

const FLAKE_AREA = 9000
const MAX_FLAKES = 160
const FLAKE_SIZE = 2.6
const MELT = 0.08
const GRAVITY = 900
const MAX_STEP = 0.05
const MAX_PIXEL_RATIO = 2
const SEASON_CHECK_MS = 60_000

export function useSnowfall({ canvas }) {
  const pixelRatio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO)
  const sprite = flakeSprite(pixelRatio)
  const now = useNow({ interval: SEASON_CHECK_MS })
  let context = null
  let flakes = []
  let crumbs = []

  function fit() {
    context.canvas.width = innerWidth * pixelRatio
    context.canvas.height = innerHeight * pixelRatio
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    const count = Math.min(Math.round((innerWidth * innerHeight) / FLAKE_AREA), MAX_FLAKES)
    flakes = flakes.slice(0, count)
    while (flakes.length < count) flakes.push(spawnFlake(innerWidth, innerHeight, true))
  }

  function paint({ x, y, radius }) {
    const size = radius * FLAKE_SIZE
    context.drawImage(sprite, x - size / 2, y - size / 2, size, size)
  }

  function snow(step, piles) {
    for (const [index, flake] of flakes.entries()) {
      const fall = flake.speed * step
      flake.y += fall
      flake.phase += step * 1.3
      flake.x += Math.sin(flake.phase) * flake.sway * step
      if (land(piles, flake, fall, flake.radius * 0.9) || flake.y > innerHeight)
        flakes[index] = spawnFlake(innerWidth, innerHeight)
      else {
        context.globalAlpha = flake.alpha
        paint(flake)
      }
    }
  }

  function tumble(step, piles) {
    context.globalAlpha = 0.95
    crumbs = crumbs.filter((crumb) => {
      crumb.speed += GRAVITY * step
      const fall = crumb.speed * step
      crumb.y += fall
      crumb.x += crumb.drift * step
      if (land(piles, crumb, fall, crumb.radius * 1.6) || crumb.y > innerHeight) return false
      paint(crumb)
      return true
    })
  }

  function melt(step, piles) {
    for (const { bins } of piles)
      for (const [index, height] of bins.entries()) bins[index] = Math.max(height - MELT * step, 0)
  }

  function heap(piles) {
    context.globalAlpha = 1
    context.fillStyle = 'rgb(255 255 255)'
    context.strokeStyle = 'rgb(160 180 200 / 0.45)'
    context.lineWidth = 0.75
    for (const { surface, bins } of piles) drawPile(context, surface, bins)
  }

  useEventListener(window, 'resize', () => context && fit())

  useRafFn(({ delta }) => {
    const element = canvas()
    if (!element) return
    if (context?.canvas !== element) {
      context = element.getContext('2d')
      fit()
    }
    const step = Math.min(delta / 1000, MAX_STEP)
    const time = performance.now()
    const piles = visiblePiles(time)
    crumbs.push(...abandonedCrumbs(time))
    context.clearRect(0, 0, innerWidth, innerHeight)
    snow(step, piles)
    tumble(step, piles)
    melt(step, piles)
    heap(piles)
  })

  return reactive({
    enabled: computed(() => snowSeason(now.value) && reducedMotion.value !== 'reduce'),
  })
}
