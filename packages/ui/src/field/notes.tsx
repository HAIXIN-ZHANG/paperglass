import { Children, Fragment, isValidElement, type ReactNode } from 'react'

/** Whether there is something to show. A text of spaces says nothing. What a component will render is not known here, so it counts. */
export const says = (node: ReactNode): boolean =>
  Children.toArray(node).some((part) => {
    if (typeof part === 'string') return part.trim() !== ''
    return isValidElement<{ children?: ReactNode }>(part) && part.type === Fragment ? says(part.props.children) : true
  })

/** The ids of what is said about a control. `ownId` is not the id of the app, which may have given `email-error` to something else. */
export function notesOf(ownId: string, { error, description, describedBy }: { error?: ReactNode; description?: ReactNode; describedBy?: string }) {
  const errorId = says(error) ? `${ownId}-error` : undefined
  const descriptionId = says(description) ? `${ownId}-description` : undefined
  return { errorId, descriptionId, describedBy: [describedBy, errorId, descriptionId].filter(Boolean).join(' ') || undefined }
}

interface NotesProps extends Pick<ReturnType<typeof notesOf>, 'errorId' | 'descriptionId'> {
  error?: ReactNode
  description?: ReactNode
  styles: Record<'error' | 'sign' | 'words' | 'description', string>
}

/** The error and the hint under a control. */
export function Notes({ errorId, descriptionId, error, description, styles }: NotesProps) {
  return (
    <>
      {errorId && (
        <div className={styles.error}>
          <svg className={styles.sign} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <circle cx="10" cy="10" r="7" />
            <path d="M10 6.5v4M10 13.4v.1" />
          </svg>
          <span id={errorId} className={styles.words}>{error}</span>
        </div>
      )}
      {descriptionId && <div id={descriptionId} className={styles.description}>{description}</div>}
    </>
  )
}
