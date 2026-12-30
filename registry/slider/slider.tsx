'use client'

import type { ReactNode } from 'react'

import {
  Slider as UiSdkSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
  type SliderOptions,
} from '@ui-sdk/react/slider'

import { FieldBox, FieldName, FieldWords } from '@/components/ui/field'
import { cn } from '@/lib/signalbox'

export type SliderProps = Omit<SliderOptions<number>, 'orientation' | 'minStepsBetweenThumbs' | 'thumbAlignment'> & {
  /** Names it, for people and for agents. */
  children: ReactNode
  /** Says more than the label can, in a sentence. */
  help?: ReactNode
  /** What is wrong and how to put it right, from your own code. */
  error?: ReactNode
  /** Classes to add. */
  className?: string
}

/** Sets a number by feel, with the number beside its label. */
export function Slider({ children, help, error, className, ...props }: SliderProps) {
  return (
    <FieldBox error={error} className={cn('flex w-full flex-col', className)}>
      <UiSdkSlider thumbAlignment="edge" {...props}>
        <span className="flex justify-between gap-4">
          <FieldName>{children}</FieldName>
          <SliderValue className="font-code font-semibold" />
        </span>
        <SliderControl className="group/slider flex h-11 cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed">
          <SliderTrack className="relative h-1 w-full rounded-full bg-control group-data-disabled/slider:bg-line">
            <SliderIndicator className="h-full rounded-full bg-strong group-data-disabled/slider:bg-ink-quiet" />
            <SliderThumb
              className={cn(
                'size-5 rounded-full border-3 border-panel bg-strong outline-ink group-data-disabled/slider:bg-ink-quiet',
                'transition-transform duration-150 ease-settle motion-reduce:transition-none data-dragging:scale-110',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-1',
              )}
            />
          </SliderTrack>
        </SliderControl>
      </UiSdkSlider>
      <FieldWords help={help} error={error} />
    </FieldBox>
  )
}
