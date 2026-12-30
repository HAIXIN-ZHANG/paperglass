import 'paperglass/styles.css'
import { hydrateRoot } from 'react-dom/client'
import { App } from './app.tsx'

hydrateRoot(document.getElementById('root') as HTMLElement, <App />)
