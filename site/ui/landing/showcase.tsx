'use client'

import type { ReactNode } from 'react'

import { Avatar } from '@/components/ui/avatar'
import { Badge, type Status } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { Dialog, DialogClose } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Grid } from '@/components/ui/grid'
import { Input } from '@/components/ui/input'
import { Menu } from '@/components/ui/menu'
import { Progress } from '@/components/ui/progress'
import { RadioGroup } from '@/components/ui/radio-group'
import { Select } from '@/components/ui/select'
import { Stack } from '@/components/ui/stack'
import { Switch } from '@/components/ui/switch'
import { Table } from '@/components/ui/table'
import { toast, Toasts } from '@/components/ui/toast'

import { DotChart } from './dot-chart'
import { wide } from './styles'

const people: { name: string; status: Status; word: string }[] = [
  { name: 'Anna Holm', status: 'done', word: 'Joined' },
  { name: 'Jonas Berg', status: 'done', word: 'Joined' },
  { name: 'Mia Lind', status: 'planned', word: 'Invited' },
]
const invoices: { id: string; to: string; due: string; status: Status; word: string; amount: string }[] = [
  { id: '1042', to: 'Harbour Hotel', due: '12 March', status: 'done', word: 'Paid', amount: '€546' },
  { id: '1043', to: 'Lind Studio', due: '18 March', status: 'running', word: 'Sent', amount: '€1,280' },
  { id: '1044', to: 'Berg & Co', due: '2 March', status: 'failed', word: 'Late', amount: '€320' },
]

/** Everyday components as they stand in an app, all of them working. The people and numbers are samples. */
export function Showcase() {
  return (
    <section id="components" aria-labelledby="components-title" className={wide}>
      <h2 id="components-title" className="sr-only">
        Components at work
      </h2>
      <Stack gap={6}>
        <Grid columns={{ base: 1, lg: 3 }} gap={6}>
          <Column>
            <Invite />
            <Card title="Photos">
              <Progress value={64}>Uploading photos</Progress>
            </Card>
          </Column>
          <Column>
            <Card title="Visits by day" className="flex-1">
              <DotChart />
            </Card>
            <Card title="Notifications">
              <Switch defaultChecked>Email me replies</Switch>
              <Switch>Send a weekly summary</Switch>
            </Card>
          </Column>
          <Column>
            <Team />
            <Card title="Time off" className="flex-1">
              <Stack gap={4}>
                <Field label="Dates">
                  <DatePicker
                    range
                    names={['First day', 'Last day']}
                    today="2027-03-02"
                    min="2027-03-02"
                    defaultValue={['2027-03-09', '2027-03-12']}
                  />
                </Field>
                <Field label="Kind">
                  <RadioGroup
                    defaultValue="holiday"
                    options={[
                      { value: 'holiday', label: 'Holiday' },
                      { value: 'parental', label: 'Parental leave' },
                    ]}
                  />
                </Field>
              </Stack>
            </Card>
          </Column>
        </Grid>
        <Card title="Invoices">
          <Table
            label="Invoices to get paid"
            rows={invoices}
            rowKey={({ id }) => id}
            columns={[
              { title: 'To', cell: ({ to }) => to },
              { title: 'Due', cell: ({ due }) => due },
              { title: 'Status', cell: ({ status, word }) => <Badge status={status}>{word}</Badge> },
              { title: 'Amount', cell: ({ amount }) => amount, align: 'end' },
            ]}
          />
        </Card>
      </Stack>
      <Toasts />
    </section>
  )
}

function Column({ children }: { children: ReactNode }) {
  return (
    <Stack gap={6} className="min-w-0">
      {children}
    </Stack>
  )
}

function Invite() {
  return (
    <Card title="Invite someone" className="flex-1">
      <Stack gap={4}>
        <Field label="Work email">
          <Input type="email" placeholder="anna@example.com" />
        </Field>
        <Field label="Role" help="You can change it later.">
          <Select
            defaultValue="editor"
            items={[
              { value: 'viewer', label: 'Viewer' },
              { value: 'editor', label: 'Editor' },
              { value: 'owner', label: 'Owner' },
            ]}
          />
        </Field>
        <Checkbox defaultChecked>Add a short welcome note</Checkbox>
        <Stack direction="across" gap={3} wrap>
          <Button
            kind="action"
            onClick={() => void toast({ title: 'Invite sent', text: 'A sample: nobody gets an email.' })}
          >
            Send invite
          </Button>
          <Dialog
            trigger={<Button>Preview</Button>}
            title="You are invited"
            description="Anna Holm asks you to join the team as an editor."
            actions={<DialogClose>Close preview</DialogClose>}
          />
        </Stack>
      </Stack>
    </Card>
  )
}

function Team() {
  return (
    <Card
      title="Team"
      actions={
        <Menu
          trigger={<Button>Manage team</Button>}
          onAction={(title) => void toast({ title })}
          items={[
            { value: 'Link copied', label: 'Copy invite link' },
            { value: 'Invites sent again', label: 'Send invites again' },
          ]}
        />
      }
    >
      <Stack gap={3}>
        {people.map(({ name, status, word }) => (
          <Stack key={name} direction="across" gap={3} align="center">
            <Avatar name={name} nameIsBeside />
            <span className="min-w-0 flex-1 font-medium">{name}</span>
            <Badge status={status}>{word}</Badge>
          </Stack>
        ))}
      </Stack>
    </Card>
  )
}
