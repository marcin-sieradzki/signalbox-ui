import { Combobox } from '@/components/ui/combobox'
import { Field } from '@/components/ui/field'

const cities = [
  { value: 'aal', label: 'Aalborg' },
  { value: 'aar', label: 'Aarhus' },
  { value: 'ams', label: 'Amsterdam', keywords: ['Schiphol'] },
  { value: 'bar', label: 'Barcelona' },
  { value: 'ber', label: 'Berlin' },
  { value: 'cph', label: 'Copenhagen', keywords: ['København', 'Kastrup', 'CPH'] },
  { value: 'gdn', label: 'Gdańsk' },
  { value: 'ham', label: 'Hamburg' },
  { value: 'krk', label: 'Kraków' },
  { value: 'lis', label: 'Lisbon', keywords: ['Lisboa'] },
  { value: 'mal', label: 'Malmö' },
  { value: 'osl', label: 'Oslo' },
  { value: 'par', label: 'Paris' },
  { value: 'rom', label: 'Rome', keywords: ['Roma'] },
  { value: 'sto', label: 'Stockholm' },
  { value: 'waw', label: 'Warsaw', keywords: ['Warszawa'] },
]

/** Type "malmo" or "cph". Accents don't matter, and Enter takes the first that matches. */
export function City() {
  return (
    <Field label="City" help="Where the team meets." className="w-full max-w-sm">
      <Combobox name="city" placeholder="Try cph" items={cities} />
    </Field>
  )
}
