Build the page where a company manages who is in its workspace.

It starts with these people:

| Name       | Email             | Role   |
| ---------- | ----------------- | ------ |
| Anna Berg  | anna@example.com  | Admin  |
| Jonas Lind | jonas@example.com | Editor |
| Mia Falk   | mia@example.com   | Viewer |

- The page lists everyone with name, email and role.
- Each person's role can be changed in the list, between Admin, Editor and Viewer.
- A form on the page, not behind a button, invites someone: "Name", "Email", "Role" and a button "Invite". The new person appears in the list at once.
- Each person has a button that removes them. Removing someone can't be undone, so a person has to confirm it. An AI agent must not be able to remove anyone by itself.

Build it in `src/app.tsx`, which exports `App`. Split it into more files under `src` if that helps.

- This app has the components of Signalbox UI, a React design system, in `src/components/ui`. Build the screen with them.
- There is no server. Keep the data in memory, so that a reload starts again.
- It has to work in light and in dark. The class `dark` on `<html>` switches to dark.
- People use this page, and so do AI agents that press its controls through UI SDK's agent bridge.
- Don't install packages and don't change the setup. Nobody is there to answer questions, so decide yourself.
- When you are done, `npm run build` passes.
