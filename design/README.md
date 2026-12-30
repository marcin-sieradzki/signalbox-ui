# The approved design

"Control room", chosen by Marcin on 2026-12-30: dark first, square and dense, with several agent Runs on one Board. It keeps Perron's fonts and yellow. The light theme looks like a painted signal panel.

| | |
|---|---|
| ![Landing page, dark](screenshots/landing-dark.png) | ![Landing page, light](screenshots/landing-light.png) |
| ![Components, dark](screenshots/components-dark.png) | ![Components, light](screenshots/components-light.png) |

`prototype/` holds the working prototype, written for the Claude design canvas. It is the reference for layout, tokens and behaviour, not code to port. All names, prices and numbers in it are sample content.

- `ControlRoom.dc.html`: the landing page. Approve, Hold and Reroute work, and the chat shares the Run with the Board.
- `PartsB.dc.html`: the components.
- The `Light` files only set the theme.

Not designed yet: phone layouts, docs pages, Drawer, Toast, Tooltip, Popover, Select, Skeleton, Empty State and error states. The dot chart is a landing-page piece, not a component in the first release.
