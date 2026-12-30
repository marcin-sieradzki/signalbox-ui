# Board

Several Runs together, with the controls and the Log of the one a person is looking at.

## Use it for

- One person watching several agents.
- A page where people come to answer what agents ask.

## Do

- Keep the Runs in the same order while they move.
  Id: board/steady-order
  Why: A row that jumps away under a finger gets the wrong press.
- Take out Runs that arrived some time ago, once the person has seen them.
  Id: board/remove-arrived
  Why: What needs a person is easier to find among few.
- Give it the full width of the page.
  Id: board/full-width
  Why: Tracks across need it. Between a phone and a wide screen they scroll inside the Board.

## Don't

- Don't use it for one Run.
  Id: board/no-single-run
  Instead: Use Track, Signal and Log.
  Why: Choosing between one thing is a step for nothing.
- Don't put a second Board with the same Runs on a page.
  Id: board/no-second-board
  Instead: Show one Run elsewhere with a Track.
  Why: Two buttons would have the same name, and an agent couldn't tell them apart.
- Don't open another Run because it needs a person.
  Id: board/no-forced-open
  Instead: Let the Board say how many need one, and let the person choose.
  Why: Someone about to press Approve would approve something else.

## Stop and say so

If there are more than about ten Runs at once, say so and ask. They need a table with filters first.
