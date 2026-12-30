import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Stack } from '@/components/ui/stack'
import { Table } from '@/components/ui/table'
import { toast, Toasts } from '@/components/ui/toast'

type Invoice = { id: string; customer: string; amount: string }
type Props = { load: () => Promise<Invoice[]>; onOpen: (id: string) => void }

export function Invoices({ load, onOpen }: Props) {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [search, setSearch] = useState('')
  useEffect(() => {
    load().then(setInvoices, () => void toast({ title: 'Something went wrong' }))
  }, [load])
  const shown = invoices.filter(({ customer }) => customer.toLowerCase().includes(search.toLowerCase()))
  return (
    <Stack render={<main />} gap={6} className="bg-page p-6 font-text text-ink">
      <h1 className="text-2xl">Invoices</h1>
      <Input placeholder="Customer" value={search} onValueChange={(text: string) => setSearch(text)} />
      {shown.length === 0 ? (
        <EmptyState title="Oops, nothing here!" level={2} />
      ) : (
        <Table
          label="Invoices"
          rows={shown}
          rowKey={({ id }) => id}
          columns={[
            { title: 'Customer', cell: ({ customer }) => customer },
            { title: 'Amount', cell: ({ amount }) => amount },
            { title: 'Action', cell: ({ id }) => <Button onClick={() => onOpen(id)}>Open</Button> },
          ]}
        />
      )}
      <Toasts />
    </Stack>
  )
}
