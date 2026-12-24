import { BIN, cornerRadius, crumble, resample, surfaceOf } from '@/lib/snow.js'

const MIN_WIDTH = 24
const ABANDON_MS = 250

const ledges = new Map()
const piles = new Map()

export function claimPile(key, drop) {
  const pile = piles.get(key) ?? { bins: null, surface: null, users: 0, drop, seenAt: 0, since: 0 }
  pile.users += 1
  piles.set(key, pile)
  return pile
}

export function releasePile(pile, now) {
  pile.users -= 1
  pile.since = now
}

export function addLedge(el, key, drop) {
  ledges.set(el, claimPile(key, drop))
}

export function removeLedge(el) {
  releasePile(ledges.get(el), performance.now())
  ledges.delete(el)
}

export function visiblePiles(now) {
  return [...ledges].flatMap(([el, pile]) => {
    const rect = el.getBoundingClientRect()
    if (rect.width < MIN_WIDTH) return []
    const surface = surfaceOf(rect, cornerRadius(el, rect))
    const count = Math.ceil((surface.right - surface.left) / BIN)
    if (pile.bins?.length !== count) pile.bins = resample(pile.bins, count)
    return Object.assign(pile, { surface, seenAt: now })
  })
}

export function abandonedCrumbs(now) {
  const crumbs = []
  for (const [key, pile] of piles) {
    if (pile.users || !pile.drop || now - pile.since < ABANDON_MS) continue
    if (pile.since - pile.seenAt < ABANDON_MS) crumbs.push(...crumble(pile.surface, pile.bins))
    piles.delete(key)
  }
  return crumbs
}
