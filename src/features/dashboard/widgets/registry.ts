import type { ComponentType } from 'react'
import type { WidgetId } from '@/store/preferencesStore'
import { ActivityWidget } from './ActivityWidget'
import { AppLaunchers } from './AppLaunchers'
import { AttentionWidget } from './AttentionWidget'
import { IncomingWidget } from './IncomingWidget'
import { KpiWidget } from './KpiWidget'
import { OtrQueueWidget } from './OtrQueueWidget'
import { RailWidget } from './RailWidget'
import type { WidgetProps } from './types'

/** Maps a widget id to its component and grid footprint (12-column grid). */
export const WIDGETS: Record<WidgetId, { component: ComponentType<WidgetProps>; span: string }> = {
  launchers: { component: AppLaunchers, span: 'lg:col-span-12' },
  kpis: { component: KpiWidget, span: 'lg:col-span-12' },
  attention: { component: AttentionWidget, span: 'lg:col-span-7' },
  otrQueue: { component: OtrQueueWidget, span: 'lg:col-span-12' },
  incoming: { component: IncomingWidget, span: 'lg:col-span-5' },
  rail: { component: RailWidget, span: 'lg:col-span-5' },
  activity: { component: ActivityWidget, span: 'lg:col-span-7' },
}
