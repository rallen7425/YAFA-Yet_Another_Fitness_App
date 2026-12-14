import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from '../App.tsx'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('BottomBar', () => {
  it('shows Home, Workouts, +, History, Menu in order', () => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    const items = Array.from(nav.querySelectorAll('a, button'))
      .map((el) => el.getAttribute('aria-label') ?? el.textContent)
    expect(items).toEqual(['Home', 'Workouts', 'Start workout', 'History', 'Menu'])
  })

  it('marks the current tab', () => {
    renderAt('/history')
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('opens the Menu pop-up and closes it on a tap outside', () => {
    renderAt('/')
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('menu-backdrop'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
