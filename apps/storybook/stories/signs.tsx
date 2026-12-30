import type { ReactNode } from 'react'

/** A few plain signs for the stories. The library has no icons: an app brings the set it likes. */
const sign = (shape: ReactNode) => () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shape}</svg>

export const Dots = sign(<path d="M4 10h.01M10 10h.01M16 10h.01" strokeWidth="3" />)
export const Glass = sign(<><circle cx="9" cy="9" r="5.5" /><path d="m13 13 4 4" /></>)
export const Cross = sign(<path d="m5 5 10 10M15 5 5 15" />)
export const Tick = sign(<path d="m4.5 10.5 3.5 3.5 7.5-8" />)
export const Bars = sign(<path d="M3 5h14M3 10h14M3 15h14" />)
export const Page = sign(<><path d="M5 2.5h7l3.5 3.5v11.5H5z" /><path d="M8 10h4.5M8 13.5h4.5" /></>)
export const Letter = sign(<><rect x="2.5" y="4.5" width="15" height="11" rx="1.5" /><path d="m3 6 7 5 7-5" /></>)
export const Box = sign(<><path d="M10 2.5 16.5 6v8L10 17.5 3.5 14V6z" /><path d="m3.5 6 6.5 3.5L16.5 6M10 9.5v8" /></>)
