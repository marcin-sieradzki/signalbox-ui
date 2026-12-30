# Tooltip

The name of a button that shows only an icon.

## Use it for

- A button with an icon and no word, in a row where words don't fit.

## Do

- Use the same words as the menu or the page uses for it: "Open log".
  Id: tooltip/same-words
  Why: An agent looks for the button by this name.
- Set `shortcut` only if your code listens for those keys.
  Id: tooltip/working-shortcut
  Why: The tooltip shows the keys. It doesn't make them work.

## Don't

- Don't put anything in it that a person needs in order to go on.
  Id: tooltip/no-essentials
  Instead: Write it in the page.
  Why: There is no resting on a button with a finger.
- Don't put it on a button that has words.
  Id: tooltip/no-worded-button
  Instead: Make the words say it.
  Why: It would hide what the button already says from agents and screen readers, because the label takes its place.
- Don't use it to say why a button is off.
  Id: tooltip/no-why-off
  Instead: Write the reason beside the button.
  Why: A person who wonders shouldn't have to look for it.

## Stop and say so

If the hint needs a sentence, a link or a button, say so and ask. A Popover or a line in the page fits better.
