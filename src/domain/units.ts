// R3. Data is stored in lb and miles. kg and km are display choices only,
// so changing units never rewrites history.

export type WeightUnit = 'lb' | 'kg'
export type DistanceUnit = 'mi' | 'km'

const KG_PER_LB = 0.45359237
const KM_PER_MI = 1.609344

export const lbToKg = (lb: number): number => lb * KG_PER_LB
export const kgToLb = (kg: number): number => kg / KG_PER_LB
export const miToKm = (mi: number): number => mi * KM_PER_MI
export const kmToMi = (km: number): number => km / KM_PER_MI

/** Stored lb to the number shown on screen. */
export const toDisplayWeight = (lb: number, unit: WeightUnit): number =>
  unit === 'kg' ? lbToKg(lb) : lb

/** A number typed on screen to stored lb. */
export const fromDisplayWeight = (value: number, unit: WeightUnit): number =>
  unit === 'kg' ? kgToLb(value) : value

export const toDisplayDistance = (mi: number, unit: DistanceUnit): number =>
  unit === 'km' ? miToKm(mi) : mi

export const fromDisplayDistance = (value: number, unit: DistanceUnit): number =>
  unit === 'km' ? kmToMi(value) : value

// Speed and elevation follow the distance unit (v2 R15): mph and ft with miles, km/h and m with km.
const M_PER_FT = 0.3048

export const speedUnit = (unit: DistanceUnit): 'mph' | 'km/h' => (unit === 'km' ? 'km/h' : 'mph')
export const elevationUnit = (unit: DistanceUnit): 'ft' | 'm' => (unit === 'km' ? 'm' : 'ft')

export const toDisplayElevation = (ft: number, unit: DistanceUnit): number => (unit === 'km' ? ft * M_PER_FT : ft)

export const fromDisplayElevation = (value: number, unit: DistanceUnit): number =>
  unit === 'km' ? value / M_PER_FT : value
