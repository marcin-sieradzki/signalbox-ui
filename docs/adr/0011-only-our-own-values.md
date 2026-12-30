# Only our own values, strict here and optional for others

Agents make up values when a tool lets them. Three rules from [Polar's Orbit](https://polar.sh/blog/orbit-llm-safe-design-system) make that harder. Polar reports early impressions, not measurements, so our public test (ADR 0009) should show whether they help.

- **Tokens are named by purpose,** such as a card's background, never by colour. In this repository Tailwind's default colours and spacing are switched off, so a class outside our tokens does nothing, and lint fails on arbitrary values such as `p-[13px]`.
- **One token holds both its light and its dark value.** Components never carry a `dark:` style, so there is none to forget.
- **Every exception is counted.** Switching off one of our rules needs a reason beside it. The Misuse check lists them all, and we review the list before each release, because a repeated exception usually means the system lacks something.

Layout uses Stack and Grid, two small components with fixed spacing choices. In our own components, site and examples, a bare `<div>` used for layout fails lint.

In an app that installs us, the strict parts are off until its owner turns them on. That app already has plain HTML and Tailwind's defaults, and switching those off would break its pages. The Base only adds tokens, under names that don't replace ones the app already has.

Orbit's main idea, StyleX instead of Tailwind, was rejected: we install through shadcn, where people expect Tailwind.
