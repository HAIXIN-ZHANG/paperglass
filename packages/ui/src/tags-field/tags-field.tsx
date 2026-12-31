'use client'

import { TagsInput as Ark } from '@ark-ui/react/tags-input'
import { useId } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { tagsField } from '../../styled-system/recipes/tags-field.js'
import { InnerInput, isInvalid, type FromField } from '../control.tsx'
import { Cross } from '../signs.tsx'

export interface TagsFieldProps extends FromField {
  /** The current values. Use them when your app controls the field. */
  value?: readonly string[]
  /** The initial values. Use them when the field controls its own value. */
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
  /** Text for screen readers. It is not visible. */
  labels: {
    /** The accessible name of the button that removes a value, such as "Remove red". */
    remove: (tag: string) => string
    /** Announced when a value is added, such as "Added red". */
    added: (tag: string) => string
    /** Announced when a value is removed, such as "Removed red". */
    removed: (tag: string) => string
    /** Announced when a value is highlighted, such as "red, press Delete to remove". */
    selected: (tag: string) => string
  }
  /** The name under which each value is submitted with a form. */
  name?: string
  /** The maximum number of values. */
  max?: number
  placeholder?: string
  disabled?: boolean
  className?: string
}

/** Collects several short values, such as product labels. Enter or a comma adds a value, and Backspace returns to the last one. Use it inside a `Field`. */
export function TagsField({ value, defaultValue, onValueChange, labels, name, max, placeholder, disabled, className, id: givenId, ...field }: TagsFieldProps) {
  const ownId = useId()
  const styles = tagsField()
  return (
    <Ark.Root
      value={value && [...value]}
      defaultValue={defaultValue && [...defaultValue]}
      onValueChange={(details) => { onValueChange?.(details.value) }}
      ids={{ input: givenId ?? ownId }}
      disabled={disabled}
      invalid={isInvalid(field)}
      max={max}
      editable={false}
      addOnPaste
      // Words that were written and not ended are an answer too.
      blurBehavior="add"
      translations={{
        deleteTagTriggerLabel: labels.remove,
        tagAdded: labels.added,
        tagsPasted: (tags) => tags.map(labels.added).join(', '),
        tagDeleted: labels.removed,
        tagSelected: labels.selected,
        noTagsSelected: '',
      }}
      className={cx(styles.root, className)}
    >
      <Ark.Context>
        {(api) => (
          <>
            {name !== undefined && api.value.map((tag) => <input key={tag} type="hidden" name={name} value={tag} disabled={disabled} />)}
            <Ark.Control className={styles.box}>
              {api.value.map((tag, index) => (
                <Ark.Item key={tag} index={index} value={tag} className={styles.item}>
                  <Ark.ItemPreview className={styles.tag}>
                    <Ark.ItemText className={styles.words}>{tag}</Ark.ItemText>
                    <Ark.ItemDeleteTrigger className={styles.remove}><Cross /></Ark.ItemDeleteTrigger>
                  </Ark.ItemPreview>
                </Ark.Item>
              ))}
              <Ark.Input {...field} placeholder={api.value.length === 0 ? placeholder : undefined} className={styles.input} asChild><InnerInput usesEscape={(input) => input.parentElement?.querySelector('[data-highlighted]') !== null} /></Ark.Input>
            </Ark.Control>
          </>
        )}
      </Ark.Context>
    </Ark.Root>
  )
}
