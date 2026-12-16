import { useCallback, useEffect, useRef } from 'react'
import { beepSecond } from '../domain/countdown'

type AudioCtor = typeof AudioContext

function audioCtor(): AudioCtor | undefined {
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor }
  return w.AudioContext ?? w.webkitAudioContext
}

/**
 * Countdown beeps (R12, E2) with Web Audio. Safari only plays sound from an
 * audio context made or resumed in a tap, so call `unlock` from the Start tap.
 * Then pass the seconds left while running: it beeps once on each of 3, 2 and 1.
 * Beeps may not play while the phone is locked (plan 7e risk).
 */
export function useCountdownBeeps(remaining: number | null): { unlock: () => void } {
  const ctx = useRef<AudioContext | null>(null)
  const lastBeep = useRef<number | null>(null)

  const unlock = useCallback(() => {
    const Ctor = audioCtor()
    if (!Ctor) return
    ctx.current ??= new Ctor()
    void ctx.current.resume?.()
  }, [])

  useEffect(() => {
    const second = remaining === null ? null : beepSecond(remaining)
    if (second === null) {
      // Reset between runs, so a Restart beeps again.
      if (remaining === null || remaining > 3) lastBeep.current = null
      return
    }
    if (lastBeep.current === second || !ctx.current) return
    lastBeep.current = second
    const ac = ctx.current
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.25
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start()
    osc.stop(ac.currentTime + 0.15)
  }, [remaining])

  useEffect(() => () => void ctx.current?.close?.(), [])

  return { unlock }
}
