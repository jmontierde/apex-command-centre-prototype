import { Bot, Train, Truck, Wrench, type LucideIcon } from 'lucide-react'
import type { AppId } from '@/domain/common'

export interface AppNavItem {
  label: string
  to: string
  /** Match the path exactly (for the app's index route). */
  end?: boolean
}

export interface AppDefinition {
  id: AppId
  name: string
  tagline: string
  icon: LucideIcon
  basePath: string
  /** Tailwind classes for the app's accent, used consistently across the shell. */
  accent: { text: string; bg: string; border: string; bar: string; tab: string }
  nav: AppNavItem[]
}

/**
 * Single registry of the platform's applications. The sidebar, dashboard
 * launchers, app headers and command palette all render from this list, which
 * is what keeps the four apps feeling like one product.
 */
export const APPS: Record<AppId, AppDefinition> = {
  shop: {
    id: 'shop',
    name: 'Apex Shop',
    tagline: 'Work orders, technicians, inventory & invoicing',
    icon: Wrench,
    basePath: '/shop',
    accent: { text: 'text-app-shop', bg: 'bg-app-shop/12', border: 'border-app-shop/40', bar: 'bg-app-shop', tab: 'border-app-shop' },
    nav: [
      { label: 'Work orders', to: '/shop', end: true },
      { label: 'Technicians', to: '/shop/technicians' },
      { label: 'Inventory', to: '/shop/inventory' },
    ],
  },
  rail: {
    id: 'rail',
    name: 'Apex Rail',
    tagline: 'Rail reefer temperature, fuel & battery monitoring',
    icon: Train,
    basePath: '/rail',
    accent: { text: 'text-app-rail', bg: 'bg-app-rail/12', border: 'border-app-rail/40', bar: 'bg-app-rail', tab: 'border-app-rail' },
    nav: [{ label: 'Fleet monitor', to: '/rail', end: true }],
  },
  otr: {
    id: 'otr',
    name: 'Apex OTR',
    tagline: 'Roadside breakdown coordination & dispatch',
    icon: Truck,
    basePath: '/otr',
    accent: { text: 'text-app-otr', bg: 'bg-app-otr/12', border: 'border-app-otr/40', bar: 'bg-app-otr', tab: 'border-app-otr' },
    nav: [
      { label: 'Incident queue', to: '/otr', end: true },
      { label: 'New incident', to: '/otr/incidents/new' },
      { label: 'Providers', to: '/otr/providers' },
    ],
  },
  ai: {
    id: 'ai',
    name: 'Apex AI',
    tagline: 'Operational assistant & shift reporting',
    icon: Bot,
    basePath: '/ai',
    accent: { text: 'text-app-ai', bg: 'bg-app-ai/12', border: 'border-app-ai/40', bar: 'bg-app-ai', tab: 'border-app-ai' },
    nav: [{ label: 'Assistant', to: '/ai', end: true }],
  },
}

export const APP_LIST: AppDefinition[] = [APPS.shop, APPS.rail, APPS.otr, APPS.ai]
