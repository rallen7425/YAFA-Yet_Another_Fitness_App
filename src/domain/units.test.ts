import { describe, expect, it } from 'vitest'
import { fromDisplayElevation, toDisplayElevation } from './units'
import { fromDisplayDistance, fromDisplayWeight, kgToLb, lbToKg, miToKm, toDisplayDistance, toDisplayWeight } from './units'

describe('units (R3)', () => {
  it('converts pounds and kilograms', () => {
    expect(lbToKg(100)).toBeCloseTo(45.359, 3)
    expect(kgToLb(20)).toBeCloseTo(44.092, 3)
  })

  it('converts miles to kilometres', () => {
    expect(miToKm(1)).toBeCloseTo(1.609, 3)
  })

  it('round-trips a kg entry through storage without drift', () => {
    const stored = fromDisplayWeight(40, 'kg')
    expect(toDisplayWeight(stored, 'kg')).toBeCloseTo(40, 10)
    const storedKm = fromDisplayDistance(5, 'km')
    expect(toDisplayDistance(storedKm, 'km')).toBeCloseTo(5, 10)
  })

  it('leaves lb and miles unchanged', () => {
    expect(toDisplayWeight(95, 'lb')).toBe(95)
    expect(fromDisplayDistance(1.1, 'mi')).toBe(1.1)
  })
})

it('shows elevation in ft with miles and m with km (v2 R15)', () => {
  expect(toDisplayElevation(523, 'mi')).toBe(523)
  expect(toDisplayElevation(523, 'km')).toBeCloseTo(159.41, 2)
  expect(fromDisplayElevation(159.4104, 'km')).toBeCloseTo(523, 2)
})
