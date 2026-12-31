'use client'

import { Combobox as Ark, createListCollection } from '@ark-ui/react/combobox'
import { useFilter } from '@ark-ui/react/locale'
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { combobox } from '../../styled-system/recipes/combobox.js'
import { menuItem } from '../../styled-system/recipes/menu-item.js'
import { textField } from '../../styled-system/recipes/text-field.js'
import { textFieldFrame } from '../../styled-system/recipes/text-field-frame.js'
import { InnerInput, isInvalid, type FromField } from '../control.tsx'
import { IconButton } from '../icon-button/icon-button.tsx'
import { toTopLayer } from '../layer.ts'
import { Down, Tick } from '../signs.tsx'
import { browserSays } from '../validity.ts'

export interface ComboboxOption {
  /** The value of this option in your app. */
  value: string
  /** The label of the option. Typing any part of it finds the option. */
  label: string
  disabled?: boolean
}

export interface ComboboxProps extends FromField {
  options: readonly ComboboxOption[]
  /** The selected `value`, or `null` for none. Use it when your app controls the selection. */
  value?: string | null
  /** The initial value. Use it when the field controls its own value. */
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  labels: {
    /** The accessible name of the button that opens the list. */
    open: string
    /** Shown and announced when no option matches. */
    empty: string
    /** Announced to screen readers while the list is filtered, such as "3 results". */
    results: (count: number) => string
  }
  /** The name under which the `value` is submitted with a form. */
  name?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  className?: string
}

const isOpen = (input: HTMLInputElement) => input.ariaExpanded === 'true'

/** Selects one option from a long list, filtered as the user types. Use it inside a `Field`. For a short list, use a `Select`. */
export function Combobox({ options, value, defaultValue, onValueChange, labels, name, placeholder, disabled, required, className, id: givenId, ...field }: ComboboxProps) {
  const ownId = useId()
  const id = givenId ?? ownId
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  // The answer is the one of the app, or our own. What a person is writing is not an answer: it makes the list shorter,
  // and goes when they choose, when they leave and when the answer changes.
  const [own, setOwn] = useState(defaultValue ?? null)
  const chosen = value === undefined ? own : value
  const [draft, setDraft] = useState<string | null>(null)
  const query = draft ?? ''
  // An app that looks for the options itself may not give the chosen one again, so its words are kept.
  const words = options.find((option) => option.value === chosen)?.label
  const [last, setLast] = useState({ chosen, words })
  if (last.chosen !== chosen) setDraft(null)
  if (last.chosen !== chosen || (words !== undefined && last.words !== words)) setLast({ chosen, words })
  const known = words ?? last.words
  const said = known ?? ''
  // The app can hold an answer whose option is not there yet. Nobody sees it, so it is not sent either.
  const sent = known === undefined ? '' : chosen ?? ''
  // The browser sees words in the box and is content, but the form would send the answer from before, or none. So it
  // waits until the person has chosen or has left.
  const isWriting = draft !== null && draft !== said
  useLayoutEffect(() => { input.current?.setCustomValidity(isWriting ? browserSays({ required: '' }) || '…' : '') }, [isWriting])
  const { contains } = useFilter({ sensitivity: 'base' })
  const collection = useMemo(
    () => createListCollection({ items: options.filter((option) => query === '' || contains(option.label, query)) }),
    [options, query, contains],
  )
  const styles = combobox()
  const row = menuItem()
  const box = textFieldFrame()
  return (
    <Ark.Root
      ref={root}
      collection={collection}
      value={chosen === null ? [] : [chosen]}
      inputValue={draft ?? said}
      onValueChange={(details) => {
        const next = details.value[0] ?? null
        setOwn(next)
        onValueChange?.(next)
      }}
      onSelect={() => { setDraft(null) }}
      // Ark puts words in too, such as those of a choice that the app may still refuse. Only what is really there counts.
      onInputValueChange={({ inputValue, reason }) => { setDraft(reason === 'input-change' && input.current?.value === inputValue ? inputValue : null) }}
      ids={{ input: id }}
      disabled={disabled}
      required={required}
      invalid={isInvalid(field)}
      openOnClick
      positioning={{ sameWidth: true, gutter: 4, fitViewport: true }}
      translations={{ triggerLabel: labels.open, noResults: labels.empty, resultsCount: labels.results, highlightedItem: ({ label }) => label ?? '' }}
      lazyMount
      unmountOnExit
      className={cx(styles.root, className)}
    >
      {name !== undefined && <input type="hidden" name={name} value={sent} disabled={disabled} />}
      <Ark.Control className={box.root}>
        <Ark.Input
          {...field}
          ref={input}
          placeholder={placeholder}
          // Ark puts the words back too, but later, and not when the list is closed already. A button of the form that
          // is pressed next has to find them there. Someone who presses the list or its button has not left.
          onBlur={() => { if (!root.current?.matches(':active')) setDraft(null) }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing || isOpen(event.currentTarget)) return
            setDraft(null)
            // It takes those words away. The next one is for the form, when the person has seen what it will send.
            if (isWriting) event.preventDefault()
          }}
          className={textField()}
          asChild
        >
          <InnerInput usesEscape={isOpen} />
        </Ark.Input>
        <span className={box.action} data-side="end">
          <Ark.Trigger asChild><IconButton label={labels.open}><Down /></IconButton></Ark.Trigger>
        </span>
      </Ark.Control>
      {/* Ark takes it away with the next frame that is drawn, for a list that fades. This one goes at once. */}
      <Ark.Context>{({ open }) => open && (
        <Ark.Positioner ref={toTopLayer} popover="manual" className={styles.layer}>
          <div className={styles.panel}>
            <Ark.Content className={styles.list} aria-label={field['aria-label'] ?? labels.open}>
              {collection.items.map((option) => (
                <Ark.Item key={option.value} item={option} className={row.root}>
                  <Ark.ItemText className={row.words}>{option.label}</Ark.ItemText>
                  <Ark.ItemIndicator className={styles.sign}><Tick /></Ark.ItemIndicator>
                </Ark.Item>
              ))}
            </Ark.Content>
            {collection.size === 0 && <div className={styles.empty}>{labels.empty}</div>}
          </div>
        </Ark.Positioner>
      )}</Ark.Context>
    </Ark.Root>
  )
}
