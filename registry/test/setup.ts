import '../base/theme.css'

// A typeface that arrives halfway through a test changes every width.
await Promise.all(['Geist', 'Geist Mono'].map((name) => document.fonts.load(`600 1rem '${name} Variable'`)))
