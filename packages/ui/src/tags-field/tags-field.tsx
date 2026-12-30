'use client'

import { TagsInput as Ark } from '@ark-ui/react/tags-input'
import { useId } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { tagsField } from '../../styled-system/recipes/tags-field.js'
import { InnerInput, isInvalid, type FromField } from '../control.tsx'
import { Cross } from '../signs.tsx'

export interface TagsFieldProps extends FromField {
  /** The answers, when your app holds them. */
  value?: readonly string[]
  /** The first answers, when the field holds them. */
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
  /** What a screen reader says. Nobody sees these words. */
  labels: {
    /** The cross of one answer, such as "Remove red". */
    remove: (tag: string) => string
    /** One answer has come, such as "Added red". */
    added: (tag: string) => string
    /** One answer has gone, such as "Removed red". */
    removed: (tag: string) => string
    /** The arrow keys are on one answer, such as "red, press Delete to remove". */
    selected: (tag: string) => string
  }
  /** Each answer is sent with its form under this name. */
  name?: string
  /** No more answers than this. */
  max?: number
  placeholder?: string
  disabled?: boolean
  className?: string
}

/** Several short answers, such as the labels of a product. Enter or a comma ends one, and Backspace goes back to it. Put it in a `Field`. */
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
