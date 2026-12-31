# The control room look, with motion written here

_The look is replaced by [0012](0012-halo-look.md). What this says about motion and about copying still holds._

The look was square corners, dark first, Perron's fonts and yellow, status by shape and word as well as colour. Tailwind 4 reads our tokens, and `tailwind-merge` combines classes.

Things travel rather than fade, start fast, land softly and don't bounce. CSS covers simple moves; Motion is used only where a move can be interrupted or an element keeps its identity between states, so an app that installs Button alone doesn't get Motion. Every move has a reduced-motion version that ends in the same state.

Tahoe UI and Fluid Functionalism share spring and hover code. We write ours from scratch and copy nothing from either, so the system looks like itself and carries no one else's notice.
