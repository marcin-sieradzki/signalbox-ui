import { Accordion } from '@/components/ui/accordion'

/** Each title says what is inside, so a person opens only what they need. */
export function HowAnAgentWorks() {
  return (
    <Accordion
      label="How an agent works"
      level={2}
      className="w-full"
      defaultValue={['ask']}
      sections={[
        { value: 'ask', title: 'When does an agent ask me?', content: 'Before it spends money or writes to anyone.' },
        { value: 'hold', title: 'What happens when I hold a run?', content: 'The agent finishes its step and waits.' },
        { value: 'log', title: 'Where can I see what it did?', content: 'In the log beside each run.' },
      ]}
    />
  )
}
