# The approved design

"Control room", chosen by Marcin on 2026-12-30: dark first, square and dense, with several agent Runs on one Board. It keeps Perron's fonts and yellow. The light theme looks like a painted signal panel.

| | |
|---|---|
| ![Landing page, dark](screenshots/landing-dark.png) | ![Landing page, light](screenshots/landing-light.png) |
| ![Components, dark](screenshots/components-dark.png) | ![Components, light](screenshots/components-light.png) |

The phone, a docs page and the remaining pieces, approved the same day:

| | |
|---|---|
| ![More components, dark](screenshots/more-dark.png) | ![More components, light](screenshots/more-light.png) |
| ![Docs page, dark](screenshots/docs-dark.png) | ![Docs page, light](screenshots/docs-light.png) |
| ![Landing on a phone, dark](screenshots/phone-landing-dark.png) | ![Landing on a phone, light](screenshots/phone-landing-light.png) |
| ![Docs page on a phone, dark](screenshots/phone-docs-dark.png) | ![Docs page on a phone, light](screenshots/phone-docs-light.png) |
| ![Pieces on a phone, dark](screenshots/phone-more-dark.png) | ![Pieces on a phone, light](screenshots/phone-more-light.png) |

`prototype/` holds the working prototype, written for the Claude design canvas. It is the reference for layout, tokens and behaviour, not code to port. All names, prices and numbers in it are sample content.

- `ControlRoom.dc.html`: the landing page. Approve, Hold and Reroute work, and the chat shares the Run with the Board.
- `PartsB.dc.html`: the components.
- `More.dc.html`: a failed Stop, every state of a Stop, Drawer, Toast, Tooltip, Popover, Select, Skeleton, Empty State, and a Button that is working or off.
- `Docs.dc.html`: a docs page.
- `PhoneLanding.dc.html`, `PhoneDocs.dc.html`, `PhoneMore.dc.html`: the same at 390 px. The Board runs down, with the Signal above it.
- The `Light` files only set the theme.

The dot chart is a landing-page piece, not a component in the first release.
