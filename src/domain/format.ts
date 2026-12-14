import type { ExerciseType, SetValues } from '../db/schema'
import { toDisplayDistance, toDisplayWeight, type DistanceUnit, type WeightUnit } from './units'

// R11: how one set is written in the log.
//   Weights     95 ×12
//   Bodyweight  ×12
//   Timed       0:45
//   Assisted    A60 ×10
//   Cardio      20 min 1.10 mi

export interface DisplayUnits {
  weight: WeightUnit
  distance: DistanceUnit
}

const DEFAULT_UNITS: DisplayUnits = { weight: 'lb', distance: 'mi' }

/** A weight to at most one decimal place, without a trailing ".0". */
export function formatNumber(n: number): string {
  return String(Math.round(n * 10) / 10)
}

/** Signed change, with a true minus sign: "−1.2", "+0.5", "0". */
export function signed(n: number): string {
  const r = Math.round(n * 10) / 10
  if (r === 0) return '0'
  return `${r < 0 ? '−' : '+'}${formatNumber(Math.abs(r))}`
}

/** A whole count with thousands separators: 1,140. */
export function formatCount(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}

/** Seconds as m:ss, or h:mm:ss from one hour. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

export function formatSet(
  type: ExerciseType,
  set: SetValues,
  units: DisplayUnits = DEFAULT_UNITS,
): string {
  const reps = set.reps !== undefined ? `×${set.reps}` : ''
  const weight =
    set.weight !== undefined ? formatNumber(toDisplayWeight(set.weight, units.weight)) : ''
  switch (type) {
    case 'Weights':
      return [weight, reps].filter(Boolean).join(' ')
    case 'Assisted':
      return [weight && `A${weight}`, reps].filter(Boolean).join(' ')
    case 'Bodyweight':
      return reps
    case 'Timed':
      return set.seconds !== undefined ? formatDuration(set.seconds) : ''
    case 'Cardio':
      return cardioLines(set, units).join(' ')
  }
}

/** Cardio as the log shows it, one value per line: "20 min", "1.10 mi". */
export function cardioLines(set: SetValues, units: DisplayUnits = DEFAULT_UNITS): string[] {
  const lines: string[] = []
  if (set.seconds !== undefined) lines.push(`${Math.round(set.seconds / 60)} min`)
  if (set.distance !== undefined)
    lines.push(`${toDisplayDistance(set.distance, units.distance).toFixed(2)} ${units.distance}`)
  return lines
}
