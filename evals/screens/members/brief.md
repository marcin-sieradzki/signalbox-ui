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
