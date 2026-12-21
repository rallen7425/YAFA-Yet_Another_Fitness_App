import type { ExerciseType, SetValues, WorkoutSet } from '../db/schema'
import type { SetGroup } from './sets'
import { elevationUnit, speedUnit, toDisplayDistance, toDisplayElevation, toDisplayWeight, type DistanceUnit, type WeightUnit } from './units'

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

/** Time per mile or km, worked out and never typed (v2 R15): "21:24 /mi". Undefined without both numbers. */
export function formatPace(set: Pick<SetValues, 'seconds' | 'distance'>, unit: DistanceUnit): string | undefined {
  if (!set.seconds || !set.distance) return undefined
  return `${formatDuration(set.seconds / toDisplayDistance(set.distance, unit))} /${unit}`
}

export type TreadmillDetails = Pick<WorkoutSet, 'inclineAvg' | 'inclineMax' | 'speedAvg' | 'speedMax' | 'elevationFt'>

export const hasTreadmillDetails = (s: TreadmillDetails): boolean =>
  [s.inclineAvg, s.inclineMax, s.speedAvg, s.speedMax, s.elevationFt].some((n) => n !== undefined)

/**
 * The treadmill line under a cardio entry (v2 R11): incline, speed, elevation, pace,
 * leaving out what was not entered. Nothing at all without a treadmill number, so
 * entries recorded before v2 read as they did.
 */
export function treadmillLine(set: SetValues & TreadmillDetails, unit: DistanceUnit): { label: string; text: string }[] {
  if (!hasTreadmillDetails(set)) return []
  const pct = (n: number | undefined) => (n !== undefined ? `${formatNumber(n)}%` : undefined)
  const speed = (n: number | undefined) => (n !== undefined ? toDisplayDistance(n, unit).toFixed(1) : undefined)
  const join = (avg: string | undefined, max: string | undefined) =>
    [avg && `${avg} avg`, max && `${max} max`].filter(Boolean).join(', ')
  const [sAvg, sMax] = [speed(set.speedAvg), speed(set.speedMax)]
  const u = speedUnit(unit)
  return [
    { label: 'Incline', text: join(pct(set.inclineAvg), pct(set.inclineMax)) },
    // The unit once, on the first number shown: "2.8 mph avg, 3.0 max".
    { label: 'Speed', text: join(sAvg && `${sAvg} ${u}`, sMax && (sAvg ? sMax : `${sMax} ${u}`)) },
    {
      label: 'Elevation',
      text: set.elevationFt !== undefined ? `${formatCount(toDisplayElevation(set.elevationFt, unit))} ${elevationUnit(unit)}` : '',
    },
    { label: 'Pace', text: formatPace(set, unit) ?? '' },
  ].filter((p) => p.text)
}

/** One side's value and the other's: "10" when they match, "10/8" when not, right first (E1). */
function pair(prefix: string, r: string | undefined, l: string | undefined): string {
  if (r === undefined && l === undefined) return ''
  if (r === l) return `${prefix}${r}`
  return `${prefix}${r ?? '–'}/${l ?? '–'}`
}

/**
 * One line of the log for one set (R11, E1). A two-sided set reads as formatSet.
 * A one-side set shows each number once when right and left match, or both,
 * right first: 25 ×10/8, A60 ×10/8, ×10/8, 0:20/0:25. With one side saved, that side.
 */
export function formatSetLine(
  type: ExerciseType,
  group: SetGroup<SetValues>,
  units: DisplayUnits = DEFAULT_UNITS,
): string {
  if (group.both) return formatSet(type, group.both, units)
  const { R: r, L: l } = group
  if (!r || !l) return r || l ? formatSet(type, (r ?? l) as SetValues, units) : ''
  const w = (s: SetValues) => (s.weight !== undefined ? formatNumber(toDisplayWeight(s.weight, units.weight)) : undefined)
  const reps = (s: SetValues) => (s.reps !== undefined ? String(s.reps) : undefined)
  const time = (s: SetValues) => (s.seconds !== undefined ? formatDuration(s.seconds) : undefined)
  switch (type) {
    case 'Weights':
      return [pair('', w(r), w(l)), pair('×', reps(r), reps(l))].filter(Boolean).join(' ')
    case 'Assisted':
      return [pair('A', w(r), w(l)), pair('×', reps(r), reps(l))].filter(Boolean).join(' ')
    case 'Bodyweight':
      return pair('×', reps(r), reps(l))
    case 'Timed':
      return pair('', time(r), time(l))
    case 'Cardio':
      return formatSet(type, r, units)
  }
}
