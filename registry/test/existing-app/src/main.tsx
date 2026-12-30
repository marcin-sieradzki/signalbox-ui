import './index.css'

import { createRoot } from 'react-dom/client'

// A page written before Signalbox UI came along: plain HTML, shadcn's tokens and Tailwind's defaults.
createRoot(document.getElementById('root')!).render(
  <main className="mx-auto grid max-w-lg gap-4 p-7">
    <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
    <p className="text-ink">Two are waiting for you.</p>
    <div data-slot="card" className="flex items-center justify-between rounded-lg border bg-card p-[13px] shadow-sm">
      <span className="text-sm text-muted-foreground">March, 1 200 kr.</span>
      <button className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Pay</button>
    </div>
    <input className="rounded-md border border-red-500 px-3 py-1" defaultValue="Search" />
    <select>
      <option>Newest first</option>
    </select>
  </main>,
)
