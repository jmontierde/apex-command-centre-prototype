import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { AppShell } from '@/components/layout/AppShell'
import { ActivityPage } from '@/features/activity/ActivityPage'
import { AiAssistantPage } from '@/features/ai/AiAssistantPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { IncidentDetailPage } from '@/features/otr/IncidentDetailPage'
import { NewIncidentPage } from '@/features/otr/NewIncidentPage'
import { OtrQueuePage } from '@/features/otr/OtrQueuePage'
import { ProvidersPage } from '@/features/otr/ProvidersPage'
import { RailHomePage } from '@/features/rail/RailHomePage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { InventoryPage } from '@/features/shop/InventoryPage'
import { ShopHomePage } from '@/features/shop/ShopHomePage'
import { TechniciansPage } from '@/features/shop/TechniciansPage'
import { WorkOrderDetailPage } from '@/features/shop/WorkOrderDetailPage'
import { NotFoundPage } from './NotFoundPage'
import { RouteErrorPage } from './RouteErrorPage'

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <DashboardPage /> },
      {
        path: 'otr',
        element: <AppLayout appId="otr" />,
        children: [
          { index: true, element: <OtrQueuePage /> },
          { path: 'incidents/new', element: <NewIncidentPage /> },
          { path: 'incidents/:id', element: <IncidentDetailPage /> },
          { path: 'providers', element: <ProvidersPage /> },
        ],
      },
      {
        path: 'shop',
        element: <AppLayout appId="shop" />,
        children: [
          { index: true, element: <ShopHomePage /> },
          { path: 'work-orders/:id', element: <WorkOrderDetailPage /> },
          { path: 'technicians', element: <TechniciansPage /> },
          { path: 'inventory', element: <InventoryPage /> },
        ],
      },
      { path: 'rail', element: <AppLayout appId="rail" />, children: [{ index: true, element: <RailHomePage /> }] },
      { path: 'ai', element: <AppLayout appId="ai" />, children: [{ index: true, element: <AiAssistantPage /> }] },
      { path: 'activity', element: <ActivityPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const createAppRouter = () => createBrowserRouter(routes)
