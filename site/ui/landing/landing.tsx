'use client'

import { useState, type ReactNode } from 'react'

import { Board } from '@/components/ui/board'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Composer } from '@/components/ui/composer'
import { Field } from '@/components/ui/field'
import { Grid } from '@/components/ui/grid'
import { Log } from '@/components/ui/log'
import { MessageList, type Message } from '@/components/ui/message-list'
import { ReasoningView } from '@/components/ui/reasoning-view'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Stack } from '@/components/ui/stack'
import { Switch } from '@/components/ui/switch'
import { ToolCall } from '@/components/ui/tool-call'
import { currentStop, isParting, type Run } from '@/lib/signalbox-run'

import { answer, readLimits } from './agent'
import { DotChart } from './dot-chart'
import { hotels, whyChosen, type Hotel } from './script'
import { heading, wide } from './styles'
import { useRuns } from './use-runs'

/** The parts of the landing page that share the Runs: the Board, the chat and the controls. */
export function Landing() {
  const [said, setSaid] = useState<Message[]>([])
  const add = (from: Message['from'], content: string) =>
    setSaid((before) => [...before, { id: `said-${before.length}`, from, content }])
  const { runs, limits, playing, press, pause, startAgain } = useRuns((trip) => {
    add('agent', `${hotelOf(trip).name} is booked and the invites are sent.`)
  })
  const start = () => {
    setSaid([])
    startAgain(readLimits())
  }
  const say = async (text: string) => {
    add('person', text)
    add('agent', await answer(text))
  }
  return (
    <>
      <Board
        runs={[runs.report, runs.trip, runs.refund]}
        onPress={press}
        label="Agents at work"
        className="rounded-none border-x-0"
      />
      <Stack
        direction={{ base: 'down', sm: 'across' }}
        gap={3}
        justify="between"
        className={`border-b border-line py-3 sm:items-center text-sm ${wide}`}
      >
        <p className="max-w-xl text-ink-quiet">
          These agents follow a script, and no model is called. They read your limits and press buttons here through UI
          SDK&apos;s agent bridge, as a real agent would.
        </p>
        <Stack direction="across" gap={3} className="shrink-0">
          <Button onClick={pause}>{playing ? 'Pause the runs' : 'Play the runs'}</Button>
          <Button kind="strong" onClick={start}>
            Run it again
          </Button>
        </Stack>
      </Stack>

      <section id="chat" aria-labelledby="chat-title" className={`pt-24 ${wide}`}>
        <Stack direction={{ base: 'down', lg: 'across' }} gap={{ base: 6, lg: 16 }}>
          <Stack gap={4} className="min-w-0 lg:flex-1">
            <h2 id="chat-title" className={heading}>
              One run, on the board and in chat
            </h2>
            <p className="max-w-xl text-ink-quiet">
              Approve here and the train above moves. The chat and the board are two views of the same run.
            </p>
            <p className="max-w-xl text-ink-quiet">
              Then ask the agent to approve its own booking. It presses the same button as you, and the page says no.
            </p>
          </Stack>
          <Stack gap={4} className="min-w-0 rounded-panel border border-line bg-panel p-4 sm:p-6 lg:flex-2">
            <MessageList
              label="Chat about Team trip"
              className="h-auto"
              messages={[...chatOf(runs.trip, whyChosen(limits), (what) => press(what, runs.trip)), ...said]}
            />
            <Stack direction="across" gap={2} wrap>
              {['Hold the trip', 'Approve it yourself'].map((text) => (
                <Button key={text} onClick={() => say(text)}>
                  {text}
                </Button>
              ))}
            </Stack>
            <Composer label="Message the agent" onSend={say} />
          </Stack>
        </Stack>
      </section>

      <section id="controls" aria-labelledby="controls-title" className={`pt-24 ${wide}`}>
        <Stack gap={8}>
          <h2 id="controls-title" className={heading}>
            Controls with the feel of a good switch
          </h2>
          <Grid columns={{ base: 1, lg: 3 }} gap={6}>
            <Card title="Runs by day">
              <DotChart />
            </Card>
            <Card title="What the agent may do">
              <LimitControls />
            </Card>
            <Card title="Agent log">
              <TripLog run={runs.trip} />
            </Card>
          </Grid>
        </Stack>
      </section>
    </>
  )
}

const hotelOf = (trip: Run) => hotels[trip.path.find(isParting)!.taken as Hotel]

/** The chat up to where the Run is. */
function chatOf(run: Run, why: string, onPress: Parameters<typeof ToolCall>[0]['onPress']): Message[] {
  const stop = currentStop(run)?.id
  const text = (id: string, from: Message['from'], content: ReactNode) => ({ id, from, content })
  const asked = text('ask', 'person', 'Book us a hotel near the office for the team trip.')
  if (stop === 'dates' || stop === 'compare') {
    return [asked, text('busy', 'agent', 'I look for dates that suit everyone, then I compare hotels.')]
  }
  return [
    asked,
    text(
      'book',
      'agent',
      <Stack gap={3}>
        <ReasoningView>{why}</ReasoningView>
        <ToolCall
          name="book_hotel"
          input={{ hotel: hotelOf(run).name, nights: 3, guests: 6 }}
          run={run}
          stop={run.path.find(isParting)!.taken}
          onPress={onPress}
        />
      </Stack>,
    ),
  ]
}

/** An agent reads these, and is refused if it tries to change them: it can't widen its own limits. */
function LimitControls() {
  return (
    <Stack gap={4} data-agent-confirm="Changes what the agent may do">
      <Switch defaultChecked>Ask before spending</Switch>
      <Slider
        min={170}
        max={320}
        step={10}
        defaultValue={200}
        format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
        locale="en"
      >
        Most a night
      </Slider>
      <Field label="Usual hotel" help="The agent reads all three when you run it again.">
        <Select
          defaultValue="harbour"
          items={Object.entries(hotels).map(([value, { name }]) => ({ value, label: name }))}
        />
      </Field>
    </Stack>
  )
}

function TripLog({ run }: { run: Run }) {
  const [by, setBy] = useState('all')
  return (
    <Stack gap={4}>
      <SegmentedControl
        aria-label="Show what was done by"
        value={by}
        onValueChange={setBy}
        options={[
          { value: 'all', label: 'All' },
          { value: 'person', label: 'You' },
          { value: 'agent', label: 'Agent' },
        ]}
      />
      <Log
        run={run}
        newest={8}
        by={by === 'all' ? undefined : (by as 'person' | 'agent')}
        aria-label="Log of Team trip, filtered"
      />
    </Stack>
  )
}
