# Motion

How things move: they start fast, land softly and never bounce.

## Use it for

- Showing where something came from, where it went, or that it is still working.

## Do

- Move things from one place to another, with `transition-transform` and `ease-settle`.
  Id: motion/move-with-settle
  Why: A thing that travels explains what happened. One that only fades doesn't.
- Use `duration-150` for a colour under the pointer, `duration-300` for something that opens or slides, and `duration-500` only for something large.
  Id: motion/duration-by-size
  Why: Longer than that, a person waits for the page.
- Put `motion-reduce:transition-none` beside every transition, and end in the same state.
  Id: motion/reduced-motion
  Why: Movement makes some people ill. They still need to see the result.
- Use the `motion` package only for a move that can be interrupted, or for one thing that changes its place.
  Id: motion/motion-package-rarely
  Why: CSS does the rest, and adds nothing to the page.
- Give a person a way to pause anything that moves by itself for more than five seconds.
  Id: motion/pausable
  Why: It pulls the eye away from reading.

## Don't

- Don't bounce or overshoot.
  Id: motion/no-bounce
  Instead: Use `ease-settle`.
  Why: These are controls. They should feel like a good switch, not like a toy.
- Don't animate width, height or position on the page where a transform can do it.
  Id: motion/transform-only
  Instead: Use `translate` and `scale`.
  Why: The browser has to lay out the page again in every frame, and it stutters.
- Don't move something a person is about to press.
  Id: motion/no-moving-target
  Instead: Keep it where it is until they have pressed.
  Why: They would press something else.

## Stop and say so

If a move is there only because the page looks still, say so and leave it out.
