import { cn } from '@/lib/signalbox'

export type SkeletonProps = {
  /** What is loading: "Loading the runs". It is read out, and shows nowhere. */
  label: string
  /** What will come: `rows` with a shape and two lines each, `text`, or one `block`, such as a picture. */
  shape?: 'rows' | 'text' | 'block'
  /** How many rows, or lines of text. */
  count?: number
  /** Classes to add. A `block` gets its height from here. */
  className?: string
}

const firsts = ['w-2/5', 'w-1/3', 'w-1/4']
const seconds = ['w-3/5', 'w-2/3', 'w-1/2']

/** The shape of what is loading, so that nothing jumps when it arrives. */
export function Skeleton({ label, shape = 'rows', count = 3, className }: SkeletonProps) {
  const each = Array.from({ length: count }, (_, index) => index)
  return (
    <div role="status" aria-busy="true" className={cn('w-full', shape === 'block' && 'h-24', className)}>
      <span className="sr-only">{label}</span>
      {shape === 'block' && <Piece className="size-full rounded-control" />}
      {shape === 'text' &&
        each.map((index) => (
          <Piece key={index} className={cn('my-2 h-3', index === count - 1 && index > 0 ? 'w-3/5' : 'w-full')} />
        ))}
      {shape === 'rows' &&
        each.map((index) => (
          <span key={index} className="flex h-14 items-center gap-3.5">
            <Piece className="size-6" />
            <span className="flex-1">
              <Piece className={cn('mb-2 h-3', firsts[index % 3])} />
              <Piece className={cn('h-2.5', seconds[index % 3])} />
            </span>
          </span>
        ))}
    </div>
  )
}

function Piece({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={cn('block overflow-hidden rounded-control bg-well', className)}>
      <span className="block h-full w-1/2 animate-sweep bg-linear-to-r from-transparent via-rail to-transparent motion-reduce:hidden" />
    </span>
  )
}
