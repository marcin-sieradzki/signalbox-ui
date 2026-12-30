// Fails when a pair of colours in tokens.ts is too close to read, in either theme.
import { colors, pairs } from '../base/tokens.ts'

type Rgb = [number, number, number]

const parse = (value: string): { rgb: Rgb; alpha: number } => {
  if (value.startsWith('#')) {
    const n = Number.parseInt(value.slice(1), 16)
    return { rgb: [n >> 16, (n >> 8) & 255, n & 255], alpha: 1 }
  }
  const [r, g, b, alpha] = (value.match(/[\d.]+/g) ?? []).map(Number)
  if (r === undefined || g === undefined || b === undefined) throw new Error(`Can't read the colour ${value}`)
  return { rgb: [r, g, b], alpha: alpha ?? 1 }
}
const over = (front: { rgb: Rgb; alpha: number }, back: Rgb) =>
  front.rgb.map((c, i) => c * front.alpha + (back[i] ?? 0) * (1 - front.alpha)) as Rgb
const light = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

let failed = 0
for (const theme of ['light', 'dark'] as const) {
  for (const { front, back, least } of pairs) {
    const behind = parse(colors[back][theme]).rgb
    const [a, b] = [light(over(parse(colors[front][theme]), behind)), light(behind)]
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    if (ratio >= least) continue
    failed += 1
    console.error(`${theme}: ${front} on ${back} is ${ratio.toFixed(2)} to 1, and needs ${least}`)
  }
}
console.log(failed ? `${failed} pairs are too close` : `${pairs.length} pairs are readable in both themes`)
process.exitCode = failed ? 1 : 0
