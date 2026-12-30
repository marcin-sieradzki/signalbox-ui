import './index.css'

import { createRoot } from 'react-dom/client'

import { Button } from '@/components/ui/button'

createRoot(document.getElementById('root')!).render(<Button kind="action">Approve</Button>)
