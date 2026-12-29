import { Children, cloneElement, Fragment, isValidElement, useId, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { field } from '../../styled-system/recipes/field.js'

type ControlProps = Pick<ComponentProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The name of the control. Leave it out around a `Checkbox` only, whose own words name it. */
  label?: ReactNode
  /** A hint that stays, such as what the answer is for. */
  description?: ReactNode
  /** What is wrong and how to put it right. Empty means that nothing is wrong. */
  error?: ReactNode
  /** One `TextField` or `Checkbox`, or a component of your own that hands its props on to one. */
  children: ReactElement<ControlProps>
}

/** Whether React would show anything for it. A text of spaces says nothing. */
const says = (node: ReactNode): boolean =>
  Children.toArray(node).some((part) => {
    if (typeof part === 'string') return part.trim() !== ''
    return isValidElement<{ children?: ReactNode }>(part) && part.type === Fragment ? says(part.props.children) : true
  })

/** Gives a control its name, a hint and an error. */
export function Field({ label, description, error, children, className, ...props }: FieldProps) {
  const ownId = useId()
  const control = Children.only(children)
  if (typeof control.type === 'string' && !['input', 'select', 'textarea'].includes(control.type)) {
    throw new Error(`Field needs the control itself as its child, not a <${control.type}> around it. Move the wrapper into a component that hands its props on to the control. If this is a Checkbox that a server component gave to a client component, put the Field in the server component too.`)
  }

  const id = control.props.id ?? ownId
  const errorId = says(error) ? `${id}-error` : undefined
  const descriptionId = says(description) ? `${id}-description` : undefined
  const describedBy = [control.props['aria-describedby'], errorId, descriptionId].filter(Boolean).join(' ')
  const labelled = says(label)
  const styles = field({ labelled })

  return (
    <div {...props} className={cx(styles.root, className)}>
      {labelled && <label htmlFor={id} className={styles.label}>{label}</label>}
      {cloneElement(control, {
        id,
        ...(describedBy && { 'aria-describedby': describedBy }),
        ...(errorId && { 'aria-invalid': true }),
      })}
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
    </div>
  )
}
