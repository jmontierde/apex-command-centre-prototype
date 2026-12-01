import type { IsoDateTime } from './common'

export type RailAlertKind = 'temp_excursion' | 'low_fuel' | 'low_battery' | 'offline'
export type RailAlertSeverity = 'critical' | 'warning'

export interface RailReading {
  at: IsoDateTime
  returnAirC: number
  fuelPct: number
  batteryV: number
}

export interface RailUnit {
  id: string
  /** Rail car / reefer number, e.g. RF-118. */
  unitNumber: string
  railcar: string
  commodity: string
  setpointC: number
  /** Allowed deviation from setpoint before an excursion is raised. */
  toleranceC: number
  location: string
  railroad: string
  lastReading: RailReading
  /** Recent readings, oldest first, used for the sparkline. */
  history: RailReading[]
  acknowledgedAlerts: RailAlertKind[]
}

export interface RailAlert {
  kind: RailAlertKind
  severity: RailAlertSeverity
  message: string
}

export const FUEL_WARNING_PCT = 25
export const FUEL_CRITICAL_PCT = 10
export const BATTERY_WARNING_V = 12.0
export const OFFLINE_AFTER_MINUTES = 90

export const RAIL_ALERT_LABEL: Record<RailAlertKind, string> = {
  temp_excursion: 'Temperature excursion',
  low_fuel: 'Low fuel',
  low_battery: 'Low battery',
  offline: 'Telemetry offline',
}

/** Evaluate the latest reading of a unit against its thresholds. Pure. */
export function evaluateRailUnit(unit: RailUnit, now: Date): RailAlert[] {
  const alerts: RailAlert[] = []
  const r = unit.lastReading
  const deviation = r.returnAirC - unit.setpointC

  if (Math.abs(deviation) > unit.toleranceC) {
    alerts.push({
      kind: 'temp_excursion',
      severity: Math.abs(deviation) > unit.toleranceC * 2 ? 'critical' : 'warning',
      message: `Return air ${r.returnAirC.toFixed(1)}°C vs setpoint ${unit.setpointC.toFixed(1)}°C`,
    })
  }
  if (r.fuelPct <= FUEL_WARNING_PCT) {
    alerts.push({
      kind: 'low_fuel',
      severity: r.fuelPct <= FUEL_CRITICAL_PCT ? 'critical' : 'warning',
      message: `Fuel at ${Math.round(r.fuelPct)}%`,
    })
  }
  if (r.batteryV < BATTERY_WARNING_V) {
    alerts.push({ kind: 'low_battery', severity: 'warning', message: `Battery ${r.batteryV.toFixed(1)} V` })
  }
  const ageMin = (now.getTime() - new Date(r.at).getTime()) / 60000
  if (ageMin > OFFLINE_AFTER_MINUTES) {
    alerts.push({
      kind: 'offline',
      severity: 'warning',
      message: `No telemetry for ${Math.round(ageMin / 60)} h`,
    })
  }
  return alerts
}

/** Alerts that have not been acknowledged by an employee. */
export function openRailAlerts(unit: RailUnit, now: Date): RailAlert[] {
  return evaluateRailUnit(unit, now).filter((a) => !unit.acknowledgedAlerts.includes(a.kind))
}

/**
 * SIMULATED telemetry: produce the next reading with a small random walk.
 * `random` is injectable so tests are deterministic.
 */
export function simulateNextReading(
  unit: RailUnit,
  now: Date,
  random: () => number = Math.random,
): RailReading {
  const r = unit.lastReading
  const drift = (random() - 0.5) * 1.2
  // Pull temperature gently back toward setpoint so most units stay healthy.
  const pull = (unit.setpointC - r.returnAirC) * 0.15
  return {
    at: now.toISOString(),
    returnAirC: Math.round((r.returnAirC + drift + pull) * 10) / 10,
    fuelPct: Math.max(0, Math.round((r.fuelPct - random() * 0.8) * 10) / 10),
    batteryV: Math.round((r.batteryV + (random() - 0.5) * 0.1) * 100) / 100,
  }
}
