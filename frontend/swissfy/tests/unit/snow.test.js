import { describe, expect, it } from 'vitest'
import { cornerRadius, crumble, land, resample, settle, snowSeason, surfaceOf } from '@/lib/snow.js'
import { claimPile, releasePile } from '@/lib/snowLedges.js'

describe('snowSeason', () => {
  it.each([
    [new Date(2026, 10, 30, 23, 59), false],
    [new Date(2026, 11, 1), true],
    [new Date(2027, 0, 15), true],
    [new Date(2027, 1, 28, 23, 59), true],
    [new Date(2027, 2, 1), false],
    [new Date(2028, 1, 29, 23, 59), true],
    [new Date(2028, 2, 1), false],
    [new Date(2028, 6, 1), false],
  ])('knows whether it snows on %s', (date, snows) => {
    expect(snowSeason(date)).toBe(snows)
  })
})

describe('settle', () => {
  it('spreads snow onto the neighbours', () => {
    const bins = new Float32Array(5)
    settle(bins, 2, 2)
    expect([...bins]).toEqual([expect.closeTo(0.4), 1, 2, 1, expect.closeTo(0.4)])
  })

  it('never piles higher than the depth', () => {
    const bins = new Float32Array(3)
    for (let index = 0; index < 20; index += 1) settle(bins, 1, 2)
    expect(Math.max(...bins)).toBe(7)
  })

  it('ignores neighbours outside the ledge', () => {
    const bins = new Float32Array(1)
    settle(bins, 0, 1)
    expect([...bins]).toEqual([1])
  })
})

describe('surfaceOf', () => {
  const rect = { left: 100, right: 140, top: 50, width: 40, height: 40 }

  it('follows the top of a round button', () => {
    const surface = surfaceOf(rect, 20)
    expect(surface.at(120)).toBe(50)
    expect(surface.at(surface.left)).toBeGreaterThan(50)
    expect(surface.left).toBeGreaterThan(rect.left)
    expect(surface.right).toBeLessThan(rect.right)
  })

  it('follows the rounded ends of a pill', () => {
    const pill = { left: 0, right: 200, top: 10, width: 200, height: 40 }
    const surface = surfaceOf(pill, 20)
    expect([surface.at(100), surface.at(20)]).toEqual([10, 10])
    expect(surface.at(surface.left)).toBeGreaterThan(10)
    expect(surface.at(200 - surface.left)).toBeCloseTo(surface.at(surface.left))
  })

  it('lies flat along the whole top of an edge', () => {
    const surface = surfaceOf(rect, 0)
    expect([surface.left, surface.right, surface.at(130)]).toEqual([100, 140, 50])
  })
})

describe('land', () => {
  const pile = () => ({
    bins: new Float32Array(10),
    surface: { left: 0, right: 30, at: () => 100 },
  })

  it('catches a flake on a ledge', () => {
    const ledge = pile()
    expect(land([ledge], { x: 10, y: 101 }, 3, 2)).toBe(true)
    expect(ledge.bins[3]).toBe(2)
  })

  it('lets a flake fall past a ledge it has not reached', () => {
    expect(land([pile()], { x: 10, y: 90 }, 3, 2)).toBe(false)
  })
})

describe('cornerRadius', () => {
  it.each([
    ['0px', 0],
    ['4px', 4],
    ['9999px', 10],
  ])('fits a radius of %s into the box', (borderRadius, radius) => {
    const el = document.createElement('div')
    el.style.borderTopLeftRadius = borderRadius
    expect(cornerRadius(el, { width: 40, height: 20 })).toBe(radius)
  })
})

describe('resample', () => {
  it('keeps the pile when the ledge changes width', () => {
    expect([...resample(new Float32Array([1, 2, 3, 4]), 2)]).toEqual([1, 3])
    expect([...resample(new Float32Array([1, 2]), 4)]).toEqual([1, 1, 2, 2])
  })

  it('starts empty without a pile', () => {
    expect([...resample(null, 3)]).toEqual([0, 0, 0])
  })
})

describe('crumble', () => {
  const surface = { left: 0, right: 6, at: () => 100 }

  it('breaks a pile into falling crumbs above the ledge', () => {
    const crumbs = crumble(surface, new Float32Array([4, 0]))
    expect(crumbs).toHaveLength(2)
    expect(crumbs.every(({ x, y }) => x >= 0 && x <= 3 && y < 100)).toBe(true)
  })

  it('leaves nothing for a bare ledge', () => {
    expect(crumble(surface, new Float32Array([1, 0.5]))).toEqual([])
  })
})

describe('claimPile', () => {
  it('gives every footer of every page the same pile', () => {
    const feed = claimPile('test-footer', false)
    const profile = claimPile('test-footer', false)
    expect(profile).toBe(feed)
    expect(feed.users).toBe(2)
  })

  it('counts who still shows the pile', () => {
    const pile = claimPile('test-fab', true)
    releasePile(pile, 10)
    expect([pile.users, pile.since]).toEqual([0, 10])
    expect(claimPile('test-fab', true)).toBe(pile)
  })
})
