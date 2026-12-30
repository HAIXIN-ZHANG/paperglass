/** A day as a person writes it, and back. Days are `2026-12-30` here, as in the app. */

const formatter = (locale: string) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' })

/** In the order and with the signs of the language, as Ark writes it too. */
export const writeDay = (day: string, locale: string) => formatter(locale).format(new Date(`${day}T00:00Z`))

const isoOf = (time: number) => (Math.abs(time) < 8.64e15 ? new Date(time).toISOString().slice(0, 10) : '')
const oneDay = 86_400_000

/**
 * The day that is written there, or `null` when it is not a whole day that exists: nothing is guessed, and nothing is
 * moved to the end of a month. It takes the order of the language, with any signs between, a short year such as `26`,
 * and `2026-12-30` in every language.
 */
function readDay(written: string, locale: string): string | null {
  const digits = [...new Intl.NumberFormat(locale, { useGrouping: false }).format(9_876_543_210)].reverse()
  // Without the marks for the direction of the text, and with the digits of every language as 0 to 9.
  const plain = (text: string) => text.replace(/[\u200e\u200f\u061c]/g, '').replace(/\p{Nd}/gu, (digit) => (digits.includes(digit) ? String(digits.indexOf(digit)) : digit)).trim()
  const text = plain(written)
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return isoOf(Date.parse(`${text}T00:00Z`) || 0) === text ? text : null

  const format = formatter(locale)
  const partsOf = (time: number) => format.formatToParts(time).map(({ type, value }) => ({ type, value: plain(value) }))
  const now = partsOf(Date.now())
  const numbers = text.match(/\d+/g) ?? []
  const order = now.filter(({ type }) => type !== 'literal' && type !== 'era').map(({ type }) => type)
  // Some languages write a word between the numbers. Other words are not a day.
  const words = now.map(({ type, value }) => (type === 'literal' || type === 'era' ? value : '')).join('')
  if (numbers.length !== 3 || [...text.replace(/\d+/g, '')].some((sign) => /\p{L}/u.test(sign) && !words.includes(sign))) return null

  const wanted = { day: 0, month: 0, year: 0 }
  const thisYear = now.find(({ type }) => type === 'year')?.value ?? ''
  for (const [index, type] of order.entries()) {
    const number = numbers[index] as string
    if (type === 'year' && number.length === 2 && thisYear.length === 4) {
      // A short year is one of the last ninety or the next ten.
      const year = Math.floor(Number(thisYear) / 100) * 100 + Number(number)
      wanted.year = year > Number(thisYear) + 10 ? year - 100 : year
    } else if (type in wanted && number.length <= (type === 'year' ? thisYear.length : 2) && (type !== 'year' || number.length === thisYear.length)) wanted[type as keyof typeof wanted] = Number(number)
    else return null
  }

  // The language may count the years or the months in its own way, as in Thailand or Iran. So this goes to the middle
  // of a month, as far away as the numbers say, until it is the right one. The day is right when it is in that month.
  const numbersAt = (time: number) => {
    const at = Object.fromEntries(partsOf(time).map(({ type, value }) => [type, Number(value)]))
    return { day: at.day ?? 0, month: at.month ?? 0, year: at.year ?? 0 }
  }
  let time = Date.parse(isoOf(Date.now()))
  for (let step = 0; step < 12 && isoOf(time); step++) {
    const at = numbersAt(time)
    if (at.year === wanted.year && at.month === wanted.month) {
      const found = time + (wanted.day - at.day) * oneDay
      const { day, month } = numbersAt(found)
      return day === wanted.day && month === wanted.month ? isoOf(found) : null
    }
    time += ((wanted.year - at.year) * 365 + (wanted.month - at.month) * 30 + 15 - at.day) * oneDay
  }
  return null
}

/** The day that is written there in every one of the languages, or `null` when they do not agree. */
export function readDayIn(written: string, languages: string[]): string | null {
  const [day = null, ...others] = new Set(languages.map((language) => readDay(written, language)))
  return others.length === 0 ? day : null
}
