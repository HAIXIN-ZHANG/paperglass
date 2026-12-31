'use client'

import { FileUpload as Ark } from '@ark-ui/react/file-upload'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { fileUpload } from '../../styled-system/recipes/file-upload.js'
import { Button } from '../button/button.tsx'
import { isInvalid, type FromField } from '../control.tsx'
import { IconButton } from '../icon-button/icon-button.tsx'
import { Cross } from '../signs.tsx'

/** In the language of the browser. Files only ever appear there, so a server does not write this. */
const sizeOf = (bytes: number) => {
  const [unit, many] = bytes < 1e6 ? ['kilobyte', Math.max(1, Math.round(bytes / 1e3))] as const : ['megabyte', bytes / 1e6] as const
  return new Intl.NumberFormat(undefined, { style: 'unit', unit, maximumFractionDigits: 1 }).format(many)
}

export interface FileUploadProps extends FromField {
  /** A short description of the files that are accepted. */
  children: ReactNode
  /** Called with all files currently in the list. */
  onFilesChange?: (files: File[]) => void
  /** Called with the rejected files. Explain the reason in the `error` of the `Field`. */
  onReject?: (files: File[]) => void
  labels: {
    /** The text of the button, such as "Choose files". */
    choose: string
    /** The accessible name of the button that removes a file, such as "Remove photo.jpg". */
    remove: (name: string) => string
  }
  /** The accepted file types, such as `['image/png', 'application/pdf']`. */
  accept?: string[]
  /** @default 1 */
  maxFiles?: number
  /** The maximum size of a file in bytes. */
  maxFileSize?: number
  /** The name under which the files are submitted with a form. */
  name?: string
  disabled?: boolean
  required?: boolean
  className?: string
}

/** Lets users choose files or drop them onto the page. It collects the files, and your app uploads them. Use it inside a `Field`. */
export function FileUpload({ children, onFilesChange, onReject, labels, accept, maxFiles = 1, maxFileSize, name, disabled, required, className, id: givenId, ...field }: FileUploadProps) {
  const ownId = useId()
  const id = givenId ?? ownId
  const styles = fileUpload()
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  // The label is for the input, which holds the files but is not in sight. The button is what a person uses, so it
  // says what the field is called too. A `Field` gives its label an id to point at. Another one mostly has none, so it
  // gets one here. A label can come later, be replaced or go without this rendering again, so the page is watched.
  const [labelId, setLabelId] = useState<string>()
  useLayoutEffect(() => {
    const element = input.current
    if (!element) return
    const point = () => {
      const label = element.labels?.[0]
      if (label && !label.id) label.id = `${ownId}-label`
      setLabelId(label?.id)
    }
    point()
    const watch = new MutationObserver(point)
    watch.observe(element.getRootNode(), { subtree: true, childList: true, attributeFilter: ['for', 'id'] })
    return () => { watch.disconnect() }
  }, [id, ownId])
  const called = field['aria-labelledby'] ?? (field['aria-label'] ? id : labelId)
  return (
    <Ark.Root
      ids={{ hiddenInput: id }}
      accept={accept as never}
      maxFiles={maxFiles}
      maxFileSize={maxFileSize}
      name={name}
      disabled={disabled}
      required={required}
      invalid={isInvalid(field)}
      onFileAccept={(details) => { onFilesChange?.(details.files) }}
      onFileReject={(details) => { if (details.files.length > 0) onReject?.(details.files.map(({ file }) => file)) }}
      className={cx(styles.root, className)}
    >
      <Ark.Dropzone disableClick role={undefined} aria-label={undefined} className={styles.place}>
        <div id={`${ownId}-words`} className={styles.words}>{children}</div>
        <Ark.Trigger asChild>
          <Button
            ref={button}
            variant="secondary"
            aria-describedby={[called, `${ownId}-words`, field['aria-describedby']].filter(Boolean).join(' ')}
            aria-invalid={field['aria-invalid']}
          >
            {labels.choose}
          </Button>
        </Ark.Trigger>
      </Ark.Dropzone>
      <Ark.Context>
        {(api) => api.acceptedFiles.length > 0 && (
          <Ark.ItemGroup className={styles.list}>
            {api.acceptedFiles.map((file) => (
              <Ark.Item key={`${file.name} ${file.size} ${file.lastModified}`} file={file} className={styles.file}>
                <Ark.ItemName className={styles.name}>{file.name}</Ark.ItemName>
                <span className={styles.size}>{sizeOf(file.size)}</span>
                <Ark.ItemDeleteTrigger asChild><IconButton label={labels.remove(file.name)}><Cross /></IconButton></Ark.ItemDeleteTrigger>
              </Ark.Item>
            ))}
          </Ark.ItemGroup>
        )}
      </Ark.Context>
      {/* The browser puts the focus here when a file is missing, and nobody would see it. */}
      <Ark.HiddenInput
        ref={input}
        aria-label={field['aria-label']}
        aria-labelledby={field['aria-labelledby']}
        onFocus={() => { button.current?.focus({ focusVisible: true } as FocusOptions) }}
      />
    </Ark.Root>
  )
}
