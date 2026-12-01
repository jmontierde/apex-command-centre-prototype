import type { Employee } from './common'
import type { Incident, ServiceProvider } from './otr'
import type { RailUnit } from './rail'
import type { InventoryItem, Technician, WorkOrder } from './shop'

/**
 * Everything the Command Centre knows about the business at a moment in time.
 * This is the shape a real backend would return (or that a set of API
 * queries would assemble); every derived view is computed from it.
 */
export interface OperationsData {
  incidents: Incident[]
  workOrders: WorkOrder[]
  railUnits: RailUnit[]
  providers: ServiceProvider[]
  technicians: Technician[]
  inventory: InventoryItem[]
  employees: Employee[]
}
