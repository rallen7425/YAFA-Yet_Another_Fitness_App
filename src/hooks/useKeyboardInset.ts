import { useEffect, useState } from 'react'

/**
 * How far the iPhone keyboard covers the bottom of the layout viewport, and
 * the height still visible. Bottom sheets sit above the keyboard with this,
 * so the field being typed in stays in view (plan section 6).
 */
export function useKeyboardInset(): { bottom: number; visibleHeight: number } {
  const read = () => {
    const vv = window.visualViewport
    if (!vv) return { bottom: 0, visibleHeight: window.innerHeight }
    return {
      bottom: Math.max(0, window.innerHeight - vv.height - vv.offsetTop),
      visibleHeight: vv.height,
    }
  }
  const [inset, setInset] = useState(read)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => setInset(read())
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [])
  return inset
}
