import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CountdownRing } from './CountdownRing'

describe('CountdownRing (R12, E2)', () => {
  const progress = (share: number) => {
    const { unmount } = render(<CountdownRing share={share} label="Countdown">0:45</CountdownRing>)
    const el = screen.queryByTestId('ring-progress')
    const out = el ? Number(el.getAttribute('data-share')) : null
    unmount()
    return out
  }

  it('draws no progress at 0, so no dot shows before Start', () => {
    expect(progress(0)).toBeNull()
  })

  it('draws a part and a full ring, never past full', () => {
    expect(progress(0.5)).toBe(0.5)
    expect(progress(1)).toBe(1)
    expect(progress(1.4)).toBe(1)
  })

  it('reads out its label as a timer', () => {
    render(<CountdownRing share={0} label="0:45, Set 2">0:45</CountdownRing>)
    expect(screen.getByRole('timer', { name: '0:45, Set 2' })).toBeTruthy()
  })
})
