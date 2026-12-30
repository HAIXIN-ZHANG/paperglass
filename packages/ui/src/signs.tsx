/** The few signs that belong to a control itself. Everything else is an icon that the app brings. */
const sign = (path: string) => function Sign({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
}

export const Cross = sign('m5 5 10 10M15 5 5 15')
export const Tick = sign('m4.8 10.4 3.4 3.4 7-7.4')
export const Down = sign('m6 8 4 4 4-4')
export const Back = sign('m12 6-4 4 4 4')
export const Forward = sign('m8 6 4 4-4 4')
export const Plus = sign('M10 5v10M5 10h10')
export const Minus = sign('M5 10h10')
export const Eye = sign('M2.5 10S5 5 10 5s7.5 5 7.5 5-2.5 5-7.5 5-7.5-5-7.5-5ZM10 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z')
export const Calendar = sign('M4 5h12v11.5H4zM4 8.5h12M7 3v3M13 3v3')
export const Copy = sign('M8 7h8.5v9.5H8zM5 13H3.5V3.5H12V5')
