import { PageTitle } from '@/components/layout/AppLayout'
import { Badge, SimulatedBadge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Pagination } from '@/components/ui/Pagination'
import { isLowStock } from '@/domain/shop'
import { usePagination } from '@/hooks/usePagination'
import { formatCurrency } from '@/lib/format'
import { useInventory } from '@/services/operations'

export function InventoryPage() {
  const items = useInventory()
  const sorted = [...items].sort((a, b) => Number(isLowStock(b)) - Number(isLowStock(a)) || a.name.localeCompare(b.name))
  const page = usePagination(sorted)
  return (
    <>
      <PageTitle title="Parts inventory" description="Stock on hand against reorder points." actions={<SimulatedBadge label="Read-only mock" />} />
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="sr-only">Parts inventory</caption>
          <thead className="text-xs uppercase tracking-wide text-ink-faint">
            <tr className="border-b border-line">
              <th className="px-4 py-2.5 font-medium">Part</th>
              <th className="px-4 py-2.5 font-medium">SKU</th>
              <th className="px-4 py-2.5 text-right font-medium">On hand</th>
              <th className="px-4 py-2.5 text-right font-medium">Reorder at</th>
              <th className="px-4 py-2.5 text-right font-medium">Unit cost</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {page.items.map((i) => (
              <tr key={i.sku} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-3">{i.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-ink-muted">{i.sku}</td>
                <td className="px-4 py-3 text-right tabular-nums">{i.onHand}</td>
                <td className="px-4 py-3 text-right tabular-nums text-ink-muted">{i.reorderPoint}</td>
                <td className="px-4 py-3 text-right tabular-nums text-ink-muted">{formatCurrency(i.unitCost)}</td>
                <td className="px-4 py-3">{isLowStock(i) ? <Badge tone="red">Reorder</Badge> : <Badge tone="green">OK</Badge>}</td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
        <Pagination page={page.page} pageCount={page.pageCount} total={page.total} start={page.start} end={page.end} onPage={page.setPage} label="parts" />
      </Card>
    </>
  )
}
