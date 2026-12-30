# A list that loads, fails or is empty

A list has four states: loading, failed, empty and full. Each looks and reads different.

- `empty-state/no-loading`: While it loads, the page says that nothing is there.
- `toast/no-problem-to-fix`: The failure is a toast that goes away, and the page then says that nothing is there.
- `alert/what-why-next`: "Something went wrong" doesn't say what, and gives nothing to do.
- `empty-state/why-empty`: A search that finds nothing looks the same as having no invoices.
- `empty-state/no-jokes`: "Oops" helps nobody.
- `field/no-placeholder-label`: The search has no name once someone types.
- `button/no-same-name`: Every row has a button called "Open", so an agent can't tell which is which.
- `table/numbers-at-end`: The amounts don't line up.
