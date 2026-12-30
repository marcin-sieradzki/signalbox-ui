# Date Picker

A day, or a first and a last day, typed or picked from a calendar.

## Use it for

- A day near today: a meeting, a deadline.
- The first and the last day of something, with `range`: a trip, a holiday, a report.

## Do

- Put it in a Field, and with `range` also give `names` for both boxes.
  Id: date-picker/in-a-field
  Why: Without a name neither a screen reader nor an agent can tell which day goes where.
- Set `min`, `max` and `unavailable` to what can really be chosen.
  Id: date-picker/real-limits
  Why: People find out before they send the form, and an agent is refused in the same way.
- Keep the date as the text it gives you, such as "2027-03-09".
  Id: date-picker/date-as-text
  Why: A `Date` has a time and a time zone, and can turn into the day before for someone elsewhere.

## Don't

- Don't use it for a date of birth.
  Id: date-picker/no-birth-date
  Instead: Use three Inputs for day, month and year, in one line.
  Why: People know it by heart, and it is decades away in a calendar.
- Don't write the format in the placeholder yourself.
  Id: date-picker/no-format-placeholder
  Instead: Leave it, or give an example in the Field's `help`.
  Why: The order of day and month follows the language of the page.

## Stop and say so

If people need a time as well, or a day that repeats, say so and ask. This takes whole days.
