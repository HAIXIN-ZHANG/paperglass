'use client'

import { DatePicker as Ark, parseDate, useDatePickerContext } from '@ark-ui/react/date-picker'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { datePicker } from '../../styled-system/recipes/date-picker.js'
import { textField } from '../../styled-system/recipes/text-field.js'
import { textFieldFrame } from '../../styled-system/recipes/text-field-frame.js'
import { Button } from '../button/button.tsx'
import { isInvalid, type FromField } from '../control.tsx'
import { IconButton } from '../icon-button/icon-button.tsx'
import { toTopLayer } from '../layer.ts'
import { Back, Calendar, Forward } from '../signs.tsx'
import { browserSays } from '../validity.ts'
import { keepFocusInSight } from './keep-focus-in-sight.ts'
import { readDayIn, writeDay } from './written-day.ts'

export interface DatePickerProps extends FromField {
  /** The language of the page, such as `en-GB`. It determines the order of day and month and the first day of the week. */
  locale: string
  /** The selected date as `2026-12-30`, or `null` for none. Use it when your app controls the value. */
  value?: string | null
  /** The initial date. Use it when the field controls its own value. */
  defaultValue?: string | null
  /**
   * Called with a date that was selected, or typed and accepted. `null` means that the field is empty or that the typed
   * text is not a date that can be selected. Invalid text stays visible, and browser validation blocks the form.
   */
  onValueChange?: (value: string | null) => void
  /** The earliest date that can be selected, as `2026-12-30`. */
  min?: string
  /** The latest date that can be selected, as `2026-12-30`. */
  max?: string
  /** Text for screen readers. It is not visible. The names of days and months come from the `locale`. */
  labels: {
    /** The button that opens the calendar, such as "Open the calendar". */
    open: string
    /** The accessible name of the calendar. */
    calendar: string
    previous: string
    next: string
    /** The button between the arrows, which opens the months and then the years, such as "Choose a month or a year". */
    wider: string
  }
  /** The expected format, such as `dd/mm/yyyy`. */
  placeholder?: string
  /** The name under which the date is submitted with a form, as `2026-12-30`. */
  name?: string
  disabled?: boolean
  required?: boolean
  className?: string
}

interface WrittenProps extends ComponentProps<'input'> {
  words: string
  /** Says which day the words are, if they are one. */
  onWords: (words: string, event: InputEvent) => string | null
  /** The person has finished. */
  onFinish: () => void
}

/**
 * The input. Ark gives it a name and a state, but what is written is read here: Ark makes a day out of anything, with
 * `31/02` as the 28th and a word as today.
 */
function Written({ words, onWords, onFinish, onBlur, ...props }: WrittenProps) {
  const { setFocusedValue } = useDatePickerContext()
  return (
    <input
      {...props}
      defaultValue={undefined}
      value={words}
      onInput={undefined}
      onChange={(event) => {
        const day = onWords(event.target.value, event.nativeEvent as InputEvent)
        // An open calendar goes to that day.
        if (day) setFocusedValue(parseDate(day))
      }}
      onBlur={(event) => {
        onBlur?.(event)
        onFinish()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
        onFinish()
        // It is for the day, as in the calendar, and not for the form.
        if (words.trim() !== '') event.preventDefault()
      }}
    />
  )
}

/** Selects a single date, typed or chosen from a calendar. Use it inside a `Field`. */
export function DatePicker({ locale, value, defaultValue, onValueChange, min, max, labels, placeholder, name, disabled, required, className, id: givenId, ...field }: DatePickerProps) {
  const ownId = useId()
  const id = givenId ?? ownId
  const styles = datePicker()
  const box = textFieldFrame()
  const input = useRef<HTMLInputElement>(null)
  // The day is the one of the app, or our own. What a person is writing is not a day yet, and `left` says that they
  // have finished: then it is one, or it stays in sight as what it is. `02/03` is another day in another language, so
  // what was begun in one is read in that one. There are several only when nobody can say which one was meant.
  const [own, setOwn] = useState(defaultValue || null)
  const chosen = value === undefined ? own : value || null
  const [draft, setDraft] = useState<{ words: string; languages: string[]; left: boolean } | null>(null)
  const [last, setLast] = useState(chosen)
  if (last !== chosen) {
    setLast(chosen)
    // Anything new from the app counts more. But when what is written is no day, the app hears `null` and may take it.
    if (!(draft?.left && chosen === null)) setDraft(null)
  }
  const wrong = draft?.left ?? false
  const sent = wrong ? null : chosen
  const allowed = (day: string) => (!min || day >= min) && (!max || day <= max)
  // Days as text have the order of days.
  const day = draft ? readDayIn(draft.words, draft.languages) : chosen
  // A day that is too late is a day, so it follows the language as others do, once the person has finished.
  const words = draft && !(wrong && day && draft.languages.some((language) => language !== locale)) ? draft.words : day ? writeDay(day, locale) : ''
  const isEmpty = words.trim() === ''
  const isGood = day !== null && allowed(day)
  // Until a day is taken, the form would send the one from before. So it waits, and also for what was left as wrong.
  const isTaken = !draft || (!wrong && day === chosen && (isEmpty || isGood))
  useLayoutEffect(() => {
    const problem: Record<string, string> = isEmpty || (isGood && !wrong) ? { required: '' } : day !== null && !isGood ? { type: 'date', ...(min && { min }), ...(max && { max }), value: day } : { pattern: '\\b\\B', value: words }
    input.current?.setCustomValidity(isTaken && (isEmpty || isGood) ? '' : browserSays(problem) || '…')
  })
  // Ark writes into the input by itself, a frame after its value changes, and also the day that the app has refused.
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const [start, end] = [input.current?.selectionStart ?? null, input.current?.selectionEnd ?? null]
    const frame = requestAnimationFrame(() => {
      if (!input.current || input.current.value === words) return
      input.current.value = words
      // Setting the caret would take the focus in Safari.
      if (input.current.matches(':focus')) input.current.setSelectionRange(start, end)
    })
    return () => { cancelAnimationFrame(frame) }
  }, [words, sent, locale, turn])

  const choose = (next: string | null) => {
    setTurn(turn + 1)
    if (next === chosen) return
    setOwn(next)
    onValueChange?.(next)
  }
  const finish = () => {
    // Still wrong. The app knows.
    if (!draft || (wrong && !isGood)) return
    setDraft(isEmpty || isGood ? null : { ...draft, left: true })
    choose(isGood ? day : null)
  }
  // Someone who comes back to what they had left begins anew.
  const writtenIn = draft && !wrong ? draft.languages : [locale]
  // Undo and redo bring words back and do not say in which language they were written, so the field remembers it.
  const seen = useRef(new Map<string, string[]>())
  const remember = (text: string, languages: string[]) => { seen.current.set(text, [...new Set([...(seen.current.get(text) ?? []), ...languages])]) }
  const write = (next: string, { data, inputType = '' }: Partial<InputEvent>) => {
    if (words !== draft?.words) remember(words, [locale])
    const languages = inputType.startsWith('history') ? seen.current.get(next) ?? [...new Set([...seen.current.values()].flat())]
      // None of the words from before are left.
      : isEmpty || data === next ? [locale]
        // The browser does not say what it put in, as when it fills in a form: it may be all of it, or a part.
        : data == null && !inputType.startsWith('delete') ? [...new Set([...writtenIn, locale])]
          : writtenIn
    remember(next, languages)
    setDraft({ words: next, languages, left: false })
    return readDayIn(next, languages)
  }
  const header = (
    <Ark.ViewControl className={styles.header}>
      <Ark.PrevTrigger asChild><IconButton label={labels.previous}><Back /></IconButton></Ark.PrevTrigger>
      <Ark.ViewTrigger asChild><Button variant="plain"><Ark.RangeText /></Button></Ark.ViewTrigger>
      <Ark.NextTrigger asChild><IconButton label={labels.next}><Forward /></IconButton></Ark.NextTrigger>
    </Ark.ViewControl>
  )
  return (
    <Ark.Root
      locale={locale}
      // Ark would show another day for one that is too early or too late.
      value={sent && allowed(sent) ? [parseDate(sent)] : []}
      onValueChange={(details) => {
        setDraft(null)
        choose(details.value[0]?.toString() ?? null)
      }}
      min={min ? parseDate(min) : undefined}
      max={max ? parseDate(max) : undefined}
      ids={{ input: () => id }}
      disabled={disabled}
      required={required}
      invalid={isInvalid(field) || wrong}
      positioning={{ placement: 'bottom-start', gutter: 4 }}
      translations={{ content: labels.calendar, dayCell: ({ valueText }) => valueText, viewTrigger: () => labels.wider }}
      lazyMount
      unmountOnExit
      className={cx(styles.root, className)}
    >
      {name !== undefined && <input type="hidden" name={name} value={sent ?? ''} disabled={disabled} />}
      <Ark.Control className={box.root}>
        <Ark.Input {...field} ref={input} aria-invalid={wrong || field['aria-invalid']} placeholder={placeholder ?? ''} fixOnBlur={false} className={textField()} asChild>
          <Written
            words={words}
            onWords={write}
            onFinish={finish}
          />
        </Ark.Input>
        <span className={box.action} data-side="end">
          <Ark.Trigger asChild><IconButton label={labels.open}><Calendar /></IconButton></Ark.Trigger>
        </span>
      </Ark.Control>
      <Ark.Positioner ref={toTopLayer} popover="manual" className={styles.layer}>
        <Ark.Content ref={keepFocusInSight} className={styles.panel}>
          <Ark.View view="day" className={styles.view}>
            {header}
            <Ark.Context>
              {(api) => (
                <Ark.Table className={styles.table}>
                  <Ark.TableHead>
                    <Ark.TableRow>{api.weekDays.map((day) => <Ark.TableHeader key={day.long} aria-label={day.long} className={styles.weekday}>{day.narrow}</Ark.TableHeader>)}</Ark.TableRow>
                  </Ark.TableHead>
                  <Ark.TableBody>
                    {api.weeks.map((week) => (
                      <Ark.TableRow key={week[0]?.toString()}>
                        {week.map((day) => <Ark.TableCell key={day.toString()} value={day} className={styles.cell}><Ark.TableCellTrigger className={styles.day}>{day.day}</Ark.TableCellTrigger></Ark.TableCell>)}
                      </Ark.TableRow>
                    ))}
                  </Ark.TableBody>
                </Ark.Table>
              )}
            </Ark.Context>
          </Ark.View>
          {(['month', 'year'] as const).map((view) => (
            <Ark.View key={view} view={view} className={styles.view}>
              {header}
              <Ark.Context>
                {(api) => (
                  <Ark.Table className={styles.table}>
                    <Ark.TableBody>
                      {(view === 'month' ? api.getMonthsGrid({ columns: 3, format: 'short' }) : api.getYearsGrid({ columns: 3 })).map((row) => (
                        <Ark.TableRow key={row[0]?.value}>
                          {row.map((cell) => <Ark.TableCell key={cell.value} value={cell.value} className={styles.cell}><Ark.TableCellTrigger className={styles.day}>{cell.label}</Ark.TableCellTrigger></Ark.TableCell>)}
                        </Ark.TableRow>
                      ))}
                    </Ark.TableBody>
                  </Ark.Table>
                )}
              </Ark.Context>
            </Ark.View>
          ))}
        </Ark.Content>
      </Ark.Positioner>
    </Ark.Root>
  )
}
