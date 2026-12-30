import { useEffect, useState } from 'react'

import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Stack } from '@/components/ui/stack'
import { Table } from '@/components/ui/table'

type Invoice = { id: string; customer: string; amount: string }
type Props = { load: () => Promise<Invoice[]>; onOpen: (id: string) => void }

export function Invoices({ load, onOpen }: Props) {
  const [invoices, setInvoices] = useState<Invoice[] | 'loading' | 'failed'>('loading')
  const [search, setSearch] = useState('')
  const [tries, setTries] = useState(1)
  useEffect(() => {
    let left = false
    load().then(
      (found) => left || setInvoices(found),
      () => left || setInvoices('failed'),
    )
    return () => {
      left = true
    }
  }, [load, tries])
  const again = () => {
    setInvoices('loading')
    setTries(tries + 1)
  }
  return (
    <Stack render={<main />} gap={6} className="bg-page p-6 font-text text-ink">
      <h1 className="text-2xl">Invoices</h1>
      <Field label="Customer">
        <Input type="search" value={search} onValueChange={(text: string) => setSearch(text)} />
      </Field>
      {invoices === 'loading' ? (
        <Skeleton label="Loading the invoices" />
      ) : invoices === 'failed' ? (
        <Alert kind="problem" title="The invoices didn't load" action={<Button onClick={again}>Load again</Button>}>
          The server did not answer. Nothing was changed.
        </Alert>
      ) : (
        <Found
          invoices={invoices.filter(({ customer }) => customer.toLowerCase().includes(search.toLowerCase()))}
          search={search}
          onClear={() => setSearch('')}
          onOpen={onOpen}
        />
      )}
    </Stack>
  )
}

type FoundProps = { invoices: Invoice[]; search: string; onClear: () => void; onOpen: (id: string) => void }

function Found({ invoices, search, onClear, onOpen }: FoundProps) {
  if (!invoices.length && search)
    return (
      <EmptyState
        title={`No invoice for "${search}"`}
        level={2}
        action={<Button onClick={onClear}>Clear the search</Button>}
      >
        Try a part of the name.
      </EmptyState>
    )
  if (!invoices.length)
    return (
      <EmptyState title="No invoices yet" level={2}>
        They come here when an order is sent.
      </EmptyState>
    )
  return (
    <Table
      label="Invoices"
      rows={invoices}
      rowKey={({ id }) => id}
      columns={[
        { title: 'Customer', cell: ({ customer }) => customer },
        { title: 'Amount', cell: ({ amount }) => amount, align: 'end' },
        {
          title: 'Action',
          align: 'end',
          cell: ({ id, customer }) => (
            <Button aria-label={`Open the invoice for ${customer}`} onClick={() => onOpen(id)}>
              Open
            </Button>
          ),
        },
      ]}
    />
  )
}
