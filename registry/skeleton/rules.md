# Skeleton

The shape of what is loading.

## Use it for

- A part of a page that takes more than about half a second, and whose shape is known.

## Do

- Give it the size of what will come.
  Why: Otherwise the page jumps, and a person presses the wrong thing.
- Use one for a whole list, not one for each row.
  Why: Each is read out, and ten times "Loading" helps nobody.

## Don't

- Don't use it for work a person started.
  Instead: Let the Button show that it works, or use Progress.
  Why: A person looks at what they pressed.
- Don't use it for a Run.
  Instead: Use Track.
  Why: What an agent does has Stops, and they can be shown from the start.
- Don't leave it when loading fails.
  Instead: Show an Alert with a way to try again.
  Why: It would promise something that never comes.

## Stop and say so

If loading often takes more than five seconds, say so and ask. The page needs to say what takes so long.
