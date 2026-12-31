# Patterns

Which component to use when several could do it.

## Which one

| What it is | Use |
| --- | --- |
| Something was done, and the page doesn't show it | `toast`, with Undo where that is possible |
| Something is wrong in one part of the page | Alert, in that part |
| One field is wrong | `error` on the Field |
| A question that can be changed later | Dialog |
| A question before something that can't be undone | Alert Dialog |
| A question about a Step in a Run | Approval |
| Details of one row, with the list in sight | Drawer |
| One to three controls that apply at once | Popover |
| A list of commands | Menu, or Command when there are many |
| The name of an icon button | Tooltip |
| A few views of the same thing | Segmented Control |
| Different things in one place | Tabs |
| Two to five choices, all in sight | Radio Group |
| Five to fifteen choices that people know | Select |
| More choices than that | Combobox |
| One agent's work | Ring and Approval |
| The work of several agents | Board |
| What an agent did with a tool, in a chat | Tool Call |
| Content is loading, and its shape is known | Skeleton |
| Work that can be counted | Progress |
| Nothing is there yet | Empty State |

## Use it for

- Choosing between components before you open their rules.

## Do

- Start with the quietest one that works: the page itself, then a toast, then something that opens.
  Id: patterns/quietest-first
  Why: Everything that opens takes a person away from what they were doing.
- Do what can be undone at once, and offer Undo.
  Id: patterns/undo-over-asking
  Why: People stop reading questions they are always asked.
- Show one thing over the page at a time.
  Id: patterns/one-thing-over-page
  Why: With two, nobody can tell which one Escape will close.
- Give each screen one `action` Button.
  Id: patterns/one-action
  Why: Yellow means the one thing to do. Two of them mean nothing.

## Don't

- Don't build a screen out of dialogs.
  Id: patterns/no-dialog-screens
  Instead: Give each step a page, or put it in the page.
  Why: A dialog has no address, so nobody can link to it or go back to it.
- Don't show the same news in two ways.
  Id: patterns/no-news-twice
  Instead: Choose the row that fits best.
  Why: A person reads it twice, and a screen reader says it twice.

## Stop and say so

If no row fits, say what the screen needs and ask. Don't bend a component into another one's job.
