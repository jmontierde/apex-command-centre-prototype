/**
 * FICTIONAL demo data. All companies, people, units and locations are made up.
 * Timestamps are generated relative to `now` so the demo always looks "live".
 */
import type { Employee, TimelineEntry } from '@/domain/common'
import type { OperationsData } from '@/domain/operations'
import type { Incident, ServiceProvider } from '@/domain/otr'
import type { RailReading, RailUnit } from '@/domain/rail'
import type { InventoryItem, Technician, WorkOrder } from '@/domain/shop'

const minAgo = (now: Date, m: number) => new Date(now.getTime() - m * 60000).toISOString()

function tl(id: string, entries: [number, TimelineEntry['kind'], string, string][], now: Date): TimelineEntry[] {
  return entries.map(([ago, kind, actor, message], i) => ({ id: `${id}-t${i}`, at: minAgo(now, ago), kind, actor, message }))
}

export const employees: Employee[] = [
  { id: 'emp_owner', name: 'Jayson Caburatan', initials: 'JC', role: 'owner', title: 'Operations Director' },
  { id: 'emp_dispatch', name: 'Priya Shah', initials: 'PS', role: 'dispatcher', title: 'OTR Dispatcher' },
  { id: 'emp_shop', name: 'Marcus Leblanc', initials: 'ML', role: 'shop_manager', title: 'Shop Manager' },
  { id: 'emp_rail', name: 'Dana Kowalski', initials: 'DK', role: 'rail_analyst', title: 'Rail Reefer Analyst' },
]

export const providers: ServiceProvider[] = [
  { id: 'prov_1', name: 'Northshore Mobile Truck Repair', region: 'Southern Ontario', phone: '(519) 555-0142', etaMinutes: 35, rating: 4.8 },
  { id: 'prov_2', name: 'Prairie Roadside Services', region: 'Manitoba / Saskatchewan', phone: '(204) 555-0117', etaMinutes: 50, rating: 4.5 },
  { id: 'prov_3', name: 'Golden Horseshoe Towing', region: 'GTA / Niagara', phone: '(905) 555-0188', etaMinutes: 25, rating: 4.6 },
  { id: 'prov_4', name: 'Foothills Fleet Rescue', region: 'Alberta', phone: '(403) 555-0164', etaMinutes: 45, rating: 4.7 },
  { id: 'prov_5', name: 'Laurentian Heavy Assist', region: 'Quebec / Eastern Ontario', phone: '(613) 555-0129', etaMinutes: 40, rating: 4.4 },
]

export const technicians: Technician[] = [
  { id: 'tech_1', name: 'Sam Okafor', specialty: 'Reefer units', shift: 'day' },
  { id: 'tech_2', name: 'Jordan Tremblay', specialty: 'Brakes & air systems', shift: 'day' },
  { id: 'tech_3', name: 'Riley Chen', specialty: 'Electrical', shift: 'day' },
  { id: 'tech_4', name: 'Casey Dubois', specialty: 'Suspension & structural', shift: 'night' },
  { id: 'tech_5', name: 'Morgan Singh', specialty: 'Tires & general', shift: 'night' },
]

export const inventory: InventoryItem[] = [
  { sku: 'BRK-SHOE-4707', name: 'Brake shoe kit 4707Q', onHand: 14, reorderPoint: 6, unitCost: 118.5 },
  { sku: 'AIR-CHMBR-3030', name: 'Air brake chamber 30/30', onHand: 3, reorderPoint: 4, unitCost: 96 },
  { sku: 'TIRE-29575', name: 'Trailer tire 295/75R22.5', onHand: 9, reorderPoint: 8, unitCost: 412 },
  { sku: 'LED-STOP-4IN', name: 'LED stop/tail lamp 4"', onHand: 42, reorderPoint: 15, unitCost: 22.75 },
  { sku: 'RFR-BELT-TK', name: 'Reefer alternator belt', onHand: 2, reorderPoint: 3, unitCost: 48.2 },
  { sku: 'GLAD-HND-PR', name: 'Gladhand pair w/ seals', onHand: 18, reorderPoint: 10, unitCost: 31 },
  { sku: 'AIRBAG-W01', name: 'Suspension air spring', onHand: 7, reorderPoint: 4, unitCost: 164 },
  { sku: 'LG-CRANK-HD', name: 'Landing gear crank handle', onHand: 5, reorderPoint: 2, unitCost: 57.9 },
]

function incidents(now: Date): Incident[] {
  const base = { closedAt: null, workOrderId: null }
  return [
    {
      ...base, id: 'inc_1041', ref: 'OTR-1041', unitNumber: 'TR-307', customer: 'Maple Route Logistics',
      driverName: 'Ken Albright', driverPhone: '(416) 555-0193', location: 'Hwy 401 EB near Exit 250, Cambridge ON',
      issueType: 'brakes', priority: 'critical', status: 'reported', providerId: null,
      description: 'Driver reports grinding and brake fade on trailer axle 2; pulled onto shoulder.',
      reportedAt: minAgo(now, 22), dispatchedAt: null,
      timeline: tl('inc_1041', [[22, 'created', 'Priya Shah', 'Incident reported by driver via phone.']], now),
    },
    {
      ...base, id: 'inc_1042', ref: 'OTR-1042', unitNumber: 'RF-221', customer: 'Prairie Cold Chain',
      driverName: 'Leah Martel', driverPhone: '(204) 555-0158', location: 'Trans-Canada Hwy 1 WB, Brandon MB',
      issueType: 'reefer_unit', priority: 'high', status: 'reported', providerId: null,
      description: 'Reefer showing alarm code 63, box temp climbing on frozen load.',
      reportedAt: minAgo(now, 6), dispatchedAt: null,
      timeline: tl('inc_1042', [[6, 'created', 'Priya Shah', 'Incident reported via driver app.']], now),
    },
    {
      ...base, id: 'inc_1040', ref: 'OTR-1040', unitNumber: 'TR-145', customer: 'Bluewater Transport',
      driverName: 'Omar Haddad', driverPhone: '(905) 555-0136', location: 'QEW Niagara-bound, Grimsby ON',
      issueType: 'electrical', priority: 'medium', status: 'reported', providerId: null,
      description: 'Trailer marker and stop lights intermittent, driver stopped at truck stop.',
      reportedAt: minAgo(now, 49), dispatchedAt: null,
      timeline: tl('inc_1040', [[49, 'created', 'Priya Shah', 'Incident reported by carrier dispatch.']], now),
    },
    {
      ...base, id: 'inc_1039', ref: 'OTR-1039', unitNumber: 'TR-204', customer: 'Northern Lights Freight',
      driverName: 'Sofia Ramos', driverPhone: '(519) 555-0171', location: 'Hwy 403 WB at Hwy 6, Hamilton ON',
      issueType: 'tire', priority: 'medium', status: 'on_scene', providerId: 'prov_1',
      description: 'Blown outer tire on rear axle, rim looks undamaged.',
      reportedAt: minAgo(now, 95), dispatchedAt: minAgo(now, 70),
      timeline: tl('inc_1039', [
        [95, 'created', 'Priya Shah', 'Incident reported by driver via phone.'],
        [70, 'status', 'Priya Shah', 'Status → Provider dispatched (Northshore Mobile Truck Repair).'],
        [55, 'status', 'Priya Shah', 'Status → Provider en route.'],
        [20, 'status', 'Priya Shah', 'Status → On scene.'],
        [12, 'note', 'Priya Shah', 'Tech confirms bead damage; unit can be towed to Cambridge shop if needed.'],
      ], now),
    },
    {
      ...base, id: 'inc_1038', ref: 'OTR-1038', unitNumber: 'TR-512', customer: 'Laurentian Carriers',
      driverName: 'Marc Gagnon', driverPhone: '(613) 555-0102', location: 'Hwy 417 EB, Kanata ON',
      issueType: 'air_system', priority: 'high', status: 'en_route', providerId: 'prov_5',
      description: 'Air leak at trailer supply line; spring brakes applied.',
      reportedAt: minAgo(now, 60), dispatchedAt: minAgo(now, 41),
      timeline: tl('inc_1038', [
        [60, 'created', 'Priya Shah', 'Incident reported by carrier dispatch.'],
        [41, 'status', 'Priya Shah', 'Status → Provider dispatched (Laurentian Heavy Assist).'],
        [30, 'status', 'Priya Shah', 'Status → Provider en route.'],
      ], now),
    },
    {
      ...base, id: 'inc_1036', ref: 'OTR-1036', unitNumber: 'RF-118', customer: 'Prairie Cold Chain',
      driverName: 'Tyler Brooks', driverPhone: '(306) 555-0110', location: 'Hwy 11 NB, North Bay ON',
      issueType: 'suspension', priority: 'high', status: 'transferred_to_shop', providerId: 'prov_5',
      description: 'Ruptured air spring on curb side; trailer leaning.',
      reportedAt: minAgo(now, 260), dispatchedAt: minAgo(now, 240), closedAt: minAgo(now, 150), workOrderId: 'wo_2316',
      timeline: tl('inc_1036', [
        [260, 'created', 'Priya Shah', 'Incident reported by driver via phone.'],
        [240, 'status', 'Priya Shah', 'Status → Provider dispatched (Laurentian Heavy Assist).'],
        [190, 'status', 'Priya Shah', 'Status → On scene.'],
        [150, 'link', 'Priya Shah', 'Transferred to Apex Shop as work order WO-2316.'],
      ], now),
    },
    {
      ...base, id: 'inc_1035', ref: 'OTR-1035', unitNumber: 'TR-099', customer: 'Northern Lights Freight',
      driverName: 'Ana Petrov', driverPhone: '(705) 555-0185', location: 'Hwy 400 SB, Barrie ON',
      issueType: 'landing_gear', priority: 'low', status: 'resolved', providerId: 'prov_1',
      description: 'Landing gear crank seized at drop yard.',
      reportedAt: minAgo(now, 400), dispatchedAt: minAgo(now, 380), closedAt: minAgo(now, 300),
      timeline: tl('inc_1035', [
        [400, 'created', 'Priya Shah', 'Incident reported by carrier dispatch.'],
        [380, 'status', 'Priya Shah', 'Status → Provider dispatched (Northshore Mobile Truck Repair).'],
        [300, 'status', 'Priya Shah', 'Status → Resolved roadside.'],
      ], now),
    },
  ]
}

function workOrders(now: Date): WorkOrder[] {
  const wo = (w: Omit<WorkOrder, 'timeline' | 'createdAt'> & { createdAgo: number; log: [number, TimelineEntry['kind'], string, string][] }): WorkOrder => {
    const { createdAgo, log, ...rest } = w
    return { ...rest, createdAt: minAgo(now, createdAgo), timeline: tl(w.id, log, now) }
  }
  return [
    wo({ id: 'wo_2316', ref: 'WO-2316', unitNumber: 'RF-118', customer: 'Prairie Cold Chain', complaint: 'Suspension: Ruptured air spring on curb side; trailer leaning.', priority: 'high', status: 'incoming', source: 'otr', sourceIncidentId: 'inc_1036', technicianId: null, bay: null, estimateHours: 4, expectedArrival: minAgo(now, -45), createdAgo: 150, log: [[150, 'created', 'Priya Shah', 'Created from roadside incident OTR-1036 at Hwy 11 NB, North Bay ON.']] }),
    wo({ id: 'wo_2315', ref: 'WO-2315', unitNumber: 'TR-388', customer: 'Bluewater Transport', complaint: 'Scheduled PM inspection and brake adjustment.', priority: 'low', status: 'incoming', source: 'scheduled', sourceIncidentId: null, technicianId: null, bay: null, estimateHours: 2, expectedArrival: minAgo(now, 25), createdAgo: 1440, log: [[1440, 'created', 'Marcus Leblanc', 'Scheduled preventive maintenance booked.']] }),
    wo({ id: 'wo_2308', ref: 'WO-2308', unitNumber: 'TR-441', customer: 'Maple Route Logistics', complaint: 'ABS lamp on; inspect wheel-end sensors before the night run.', priority: 'medium', status: 'incoming', source: 'walk_in', sourceIncidentId: null, technicianId: null, bay: null, estimateHours: 1.5, expectedArrival: minAgo(now, -90), createdAgo: 80, log: [[80, 'created', 'Marcus Leblanc', 'Walk-in arrival booked for this evening.']] }),
    wo({ id: 'wo_2307', ref: 'WO-2307', unitNumber: 'RF-090', customer: 'Prairie Cold Chain', complaint: 'Reefer not holding setpoint after a rail handoff; shop to verify the charge.', priority: 'high', status: 'incoming', source: 'rail', sourceIncidentId: null, technicianId: null, bay: null, estimateHours: 3, expectedArrival: minAgo(now, -150), createdAgo: 220, log: [[220, 'created', 'Dana Kowalski', 'Shop follow-up booked from Apex Rail.']] }),
    wo({ id: 'wo_2306', ref: 'WO-2306', unitNumber: 'TR-618', customer: 'Northern Lights Freight', complaint: 'Scheduled brake adjustment and lighting check.', priority: 'low', status: 'incoming', source: 'scheduled', sourceIncidentId: null, technicianId: null, bay: null, estimateHours: 2, expectedArrival: minAgo(now, -240), createdAgo: 900, log: [[900, 'created', 'Marcus Leblanc', 'Scheduled preventive maintenance booked.']] }),
    wo({ id: 'wo_2314', ref: 'WO-2314', unitNumber: 'RF-305', customer: 'Prairie Cold Chain', complaint: 'Reefer unit not holding setpoint, suspected refrigerant leak.', priority: 'high', status: 'in_progress', source: 'rail', sourceIncidentId: null, technicianId: 'tech_1', bay: 'Bay 2', estimateHours: 5, expectedArrival: null, createdAgo: 300, log: [[300, 'created', 'Dana Kowalski', 'Created from Apex Rail excursion follow-up.'], [240, 'status', 'Marcus Leblanc', 'Status → Checked in.'], [200, 'status', 'Sam Okafor', 'Status → In progress.']] }),
    wo({ id: 'wo_2313', ref: 'WO-2313', unitNumber: 'TR-221', customer: 'Maple Route Logistics', complaint: 'Replace air brake chamber, axle 1 road side.', priority: 'medium', status: 'waiting_parts', source: 'walk_in', sourceIncidentId: null, technicianId: 'tech_2', bay: 'Bay 4', estimateHours: 2.5, expectedArrival: null, createdAgo: 600, log: [[600, 'created', 'Marcus Leblanc', 'Walk-in work order opened.'], [540, 'status', 'Jordan Tremblay', 'Status → In progress.'], [480, 'status', 'Jordan Tremblay', 'Status → Waiting on parts (AIR-CHMBR-3030).']] }),
    wo({ id: 'wo_2312', ref: 'WO-2312', unitNumber: 'TR-076', customer: 'Northern Lights Freight', complaint: 'Lighting harness repair, multiple lamps out.', priority: 'medium', status: 'ready_to_invoice', source: 'walk_in', sourceIncidentId: null, technicianId: 'tech_3', bay: null, estimateHours: 3, expectedArrival: null, createdAgo: 900, log: [[900, 'created', 'Marcus Leblanc', 'Walk-in work order opened.'], [120, 'status', 'Riley Chen', 'Status → Ready to invoice.']] }),
    wo({ id: 'wo_2311', ref: 'WO-2311', unitNumber: 'TR-410', customer: 'Laurentian Carriers', complaint: 'Two trailer tires replaced, alignment check.', priority: 'low', status: 'ready_to_invoice', source: 'walk_in', sourceIncidentId: null, technicianId: 'tech_5', bay: null, estimateHours: 1.5, expectedArrival: null, createdAgo: 1300, log: [[1300, 'created', 'Marcus Leblanc', 'Walk-in work order opened.'], [200, 'status', 'Morgan Singh', 'Status → Ready to invoice.']] }),
    wo({ id: 'wo_2310', ref: 'WO-2310', unitNumber: 'TR-233', customer: 'Bluewater Transport', complaint: 'Landing gear replacement.', priority: 'medium', status: 'checked_in', source: 'walk_in', sourceIncidentId: null, technicianId: 'tech_4', bay: 'Bay 1', estimateHours: 3, expectedArrival: null, createdAgo: 90, log: [[90, 'created', 'Marcus Leblanc', 'Walk-in work order opened.'], [80, 'status', 'Marcus Leblanc', 'Status → Checked in.']] }),
    wo({ id: 'wo_2309', ref: 'WO-2309', unitNumber: 'TR-150', customer: 'Maple Route Logistics', complaint: 'Annual safety inspection (CVIP).', priority: 'low', status: 'invoiced', source: 'scheduled', sourceIncidentId: null, technicianId: 'tech_2', bay: null, estimateHours: 2, expectedArrival: null, createdAgo: 2900, log: [[2900, 'created', 'Marcus Leblanc', 'Scheduled inspection booked.'], [1500, 'status', 'Marcus Leblanc', 'Status → Invoiced.']] }),
  ]
}

function railUnits(now: Date): RailUnit[] {
  const history = (setpoint: number, last: RailReading, steps = 12): RailReading[] =>
    Array.from({ length: steps }, (_, i) => {
      const t = (i + 1) / steps
      return {
        at: minAgo(now, (steps - i) * 15),
        returnAirC: Math.round((setpoint + (last.returnAirC - setpoint) * t * t + Math.sin(i) * 0.3) * 10) / 10,
        fuelPct: Math.round((last.fuelPct + (steps - i) * 0.6) * 10) / 10,
        batteryV: last.batteryV,
      }
    })
  const unit = (u: Omit<RailUnit, 'history' | 'acknowledgedAlerts' | 'lastReading'> & { reading: Omit<RailReading, 'at'>; ago?: number }): RailUnit => {
    const { reading, ago = 4, ...rest } = u
    const lastReading = { ...reading, at: minAgo(now, ago) }
    return { ...rest, lastReading, history: [...history(u.setpointC, lastReading), lastReading], acknowledgedAlerts: [] }
  }
  return [
    unit({ id: 'rail_4410', unitNumber: 'AXR-4410', railcar: 'ARMN 762104', commodity: 'Frozen poultry', setpointC: -18, toleranceC: 2, location: 'Winnipeg, MB (Symington Yard)', railroad: 'CN', reading: { returnAirC: -11.4, fuelPct: 61, batteryV: 12.7 } }),
    unit({ id: 'rail_4415', unitNumber: 'AXR-4415', railcar: 'ARMN 762231', commodity: 'Fresh produce', setpointC: 2, toleranceC: 1.5, location: 'Thunder Bay, ON', railroad: 'CN', reading: { returnAirC: 4.2, fuelPct: 48, batteryV: 12.6 } }),
    unit({ id: 'rail_4421', unitNumber: 'AXR-4421', railcar: 'ARMN 762358', commodity: 'Dairy', setpointC: 3, toleranceC: 1.5, location: 'Moose Jaw, SK', railroad: 'CPKC', reading: { returnAirC: 3.4, fuelPct: 18, batteryV: 12.5 } }),
    unit({ id: 'rail_4427', unitNumber: 'AXR-4427', railcar: 'ARMN 762402', commodity: 'Frozen seafood', setpointC: -20, toleranceC: 2, location: 'Montréal, QC (Taschereau Yard)', railroad: 'CN', reading: { returnAirC: -19.6, fuelPct: 72, batteryV: 11.6 } }),
    unit({ id: 'rail_4433', unitNumber: 'AXR-4433', railcar: 'ARMN 762519', commodity: 'Pharmaceuticals', setpointC: 5, toleranceC: 1, location: 'Calgary, AB (Alyth Yard)', railroad: 'CPKC', reading: { returnAirC: 5.2, fuelPct: 83, batteryV: 12.8 } }),
    unit({ id: 'rail_4438', unitNumber: 'AXR-4438', railcar: 'ARMN 762633', commodity: 'Frozen bakery', setpointC: -18, toleranceC: 2, location: 'Sudbury, ON', railroad: 'CPKC', reading: { returnAirC: -17.1, fuelPct: 55, batteryV: 12.6 }, ago: 140 }),
    unit({ id: 'rail_4442', unitNumber: 'AXR-4442', railcar: 'ARMN 762790', commodity: 'Fresh meat', setpointC: -1, toleranceC: 1.5, location: 'Edmonton, AB (Walker Yard)', railroad: 'CN', reading: { returnAirC: -0.6, fuelPct: 39, batteryV: 12.7 } }),
    unit({ id: 'rail_4450', unitNumber: 'AXR-4450', railcar: 'ARMN 762811', commodity: 'Ice cream', setpointC: -25, toleranceC: 2, location: 'Toronto, ON (MacMillan Yard)', railroad: 'CN', reading: { returnAirC: -24.3, fuelPct: 66, batteryV: 12.9 } }),
  ]
}

/** Build a fresh, internally consistent demo dataset. */
export function createSeedData(now: Date = new Date()): OperationsData {
  return {
    incidents: incidents(now),
    workOrders: workOrders(now),
    railUnits: railUnits(now),
    providers,
    technicians,
    inventory,
    employees,
  }
}
