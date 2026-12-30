Build it in `src/app.tsx`, which exports `App`. Split it into more files under `src` if that helps.

- This app has the components of Signalbox UI, a React design system, in `src/components/ui`. Build the screen with them.
- There is no server. Keep the data in memory, so that a reload starts again.
- It has to work in light and in dark. The class `dark` on `<html>` switches to dark.
- People use this page, and so do AI agents that press its controls through UI SDK's agent bridge.
- Don't install packages and don't change the setup. Nobody is there to answer questions, so decide yourself.
- You can run npm scripts, one command at a time. There is no browser to look in.
- When you are done, `npm run build` passes.
