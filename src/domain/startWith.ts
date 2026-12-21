import type { ExerciseType, SetValues, StartWith, WorkoutEntry } from '../db/schema'
import { formatNumber, formatSet, type DisplayUnits } from './format'
import { fromDisplayDistance, fromDisplayWeight, toDisplayDistance, toDisplayWeight } from './units'

// "Start with" (R7, v2 R30): Same as last time, or a set value for the type.

/** What is typed in the Start with fields. */
export interface StartValues {
  weight: string
  reps: string
  seconds: string
  minutes: string
  distance: string
}

const num = (s: string): number | undefined => {
  const n = Number.parseFloat(s)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

export function toStartValues(start: StartWith, units: DisplayUnits): StartValues {
  const v: SetValues = start.kind === 'value' ? start : {}
  return {
    weight: v.weight !== undefined ? formatNumber(toDisplayWeight(v.weight, units.weight)) : '',
    reps: v.reps !== undefined ? String(v.reps) : '',
    seconds: v.seconds !== undefined ? String(v.seconds) : '',
    minutes: v.seconds !== undefined ? String(Math.round(v.seconds / 60)) : '',
    distance:
      v.distance !== undefined ? formatNumber(Math.round(toDisplayDistance(v.distance, units.distance) * 100) / 100) : '',
  }
}

/**
 * The start value suited to the type, or undefined if it is missing. A template
 * holds a weight only; in a workout, reps can go with it (v2 plan D1). Blank reps
 * come from last time.
 */
export function toStart(type: ExerciseType, v: StartValues, units: DisplayUnits, withReps = false): StartWith | undefined {
  switch (type) {
    case 'Weights':
    case 'Assisted': {
      const w = num(v.weight)
      if (w === undefined) return undefined
      const reps = withReps ? Math.round(num(v.reps) ?? 0) : 0
      return { kind: 'value', weight: fromDisplayWeight(w, units.weight), ...(reps > 0 ? { reps } : {}) }
    }
    case 'Bodyweight': {
      const r = num(v.reps)
      return r ? { kind: 'value', reps: Math.round(r) } : undefined
    }
    case 'Timed': {
      const s = num(v.seconds)
      return s ? { kind: 'value', seconds: Math.round(s) } : undefined
    }
    case 'Cardio': {
      const m = num(v.minutes)
      const d = num(v.distance)
      if (!m) return undefined
      return { kind: 'value', seconds: Math.round(m * 60), distance: d !== undefined ? fromDisplayDistance(d, units.distance) : undefined }
    }
  }
}

/** A row's settings in the section editor (v2 R13): "2 sets · Start 30 lb ×10", "3 sets · Same as last time". */
export function entrySummary(entry: Pick<WorkoutEntry, 'sets' | 'start'>, type: ExerciseType, units: DisplayUnits): string {
  let start = 'Same as last time'
  if (entry.start.kind === 'value') {
    const { weight, reps } = entry.start
    const text =
      (type === 'Weights' || type === 'Assisted') && weight !== undefined
        ? [
            `${type === 'Assisted' ? 'assist ' : ''}${formatNumber(toDisplayWeight(weight, units.weight))} ${units.weight}`,
            reps !== undefined && `×${reps}`,
          ]
            .filter(Boolean)
            .join(' ')
        : type === 'Weights' || type === 'Assisted'
          ? ''
          : formatSet(type, entry.start, units)
    if (text) start = `Start ${text}`
  }
  return type === 'Cardio' ? start : `${entry.sets} ${entry.sets === 1 ? 'set' : 'sets'} · ${start}`
}
