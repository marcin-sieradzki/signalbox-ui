import type { Docs } from '../../../registry/docs/markdown.ts'

/** Words that say nothing about which component is meant. */
const empty = new Set(
  'a about all am an and are as at be by can do does for from has have how i if in into is it its let like me my need of on or our show shows so some someone something that the their them then there they thing things this to ui up us use user users want way we what when where which who will with you your person people component'.split(
    ' ',
  ),
)

/** "Deleting", "deletes" and "deleted" are one word here. */
const root = (word: string) =>
  word
    .replace(/(?:ies|ied)$/, 'y')
    .replace(/(?<=\w{3})(?:ing|ed|es|s)$/, '')
    .replace(/(?<=\w{3})e$/, '')
    .replace(/([^aeiouls])\1$/, '$1')

export const wordsOf = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => !empty.has(word)).map(root)

/** How much a word says, by where it is found. */
const weights = { title: 5, aka: 4, summary: 2, useFor: 2, group: 1 }

/** The components for a need in plain words, best first. None when no word fits. */
export function find(docs: Docs[], need: string): Docs[] {
  const wanted = new Set(wordsOf(need))
  const pages = docs.map((page) => ({
    page,
    fields: {
      title: wordsOf(page.title),
      aka: page.aka.flatMap(wordsOf),
      summary: wordsOf(page.rules.summary),
      useFor: page.rules.useFor.flatMap(wordsOf),
      group: wordsOf(page.group),
    },
    // A name of several words counts for more when all of it is there: "command palette".
    names: [page.title, ...page.aka].map(wordsOf).filter((name) => name.length > 0),
  }))
  const pagesWith = (word: string) =>
    pages.filter(({ fields }) => Object.values(fields).some((words) => words.includes(word))).length

  return pages
    .map(({ page, fields, names }) => {
      let score = 0
      for (const word of wanted) {
        const best = Math.max(
          0,
          ...Object.entries(fields).map(([field, words]) =>
            words.includes(word) ? weights[field as keyof typeof weights] : 0,
          ),
        )
        // A word that few components have says more than one that many have.
        if (best) score += best * Math.log(1 + docs.length / pagesWith(word))
      }
      for (const name of names) if (name.every((word) => wanted.has(word))) score += 6 * name.length
      return { page, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ page }) => page)
}
