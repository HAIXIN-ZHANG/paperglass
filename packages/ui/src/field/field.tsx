import { Children, cloneElement, Fragment, useId, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { field } from '../../styled-system/recipes/field.js'
import { Notes, notesOf, says } from './notes.tsx'

type ControlProps = Pick<ComponentProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The label of the control. Omit it only around a `Checkbox`, which has its own label. */
  label?: ReactNode
  /** Help text that stays visible, such as the purpose of the field. */
  description?: ReactNode
  /**
   * The error message. Describe the problem and how to fix it. `null`, `undefined`, `false`, spaces, and an array
   * or fragment of only these mean that there is no error. A component always counts as an error, even when it
   * renders nothing, so pass it conditionally: `error={hasError ? <Message /> : null}`.
   */
  error?: ReactNode
  /** A single control, or your own component that passes its props to one. */
  children: ReactElement<ControlProps>
}

/** Adds a label, a description and an error message to a control. */
export function Field({ label, description, error, children, className, ...props }: FieldProps) {
  const ownId = useId()
  const control = Children.only(children)
  if (control.type === Fragment) {
    throw new Error('Field needs the control itself as its child, not a fragment around it, which cannot hand on the name and the error. Take the fragment away, or move what is in it into a component that hands its props on to the control.')
  }
  if (typeof control.type === 'string' && !['input', 'select', 'textarea'].includes(control.type)) {
    throw new Error(`Field needs the control itself as its child, not a <${control.type}> around it. Move the wrapper into a component that hands its props on to the control. If this is a Checkbox that a server component gave to a client component, put the Field in the server component too.`)
  }

  const id = control.props.id ?? ownId
  const { describedBy, ...notes } = notesOf(ownId, { error, description, describedBy: control.props['aria-describedby'] })
  const labelled = says(label)
  const styles = field({ labelled })

  return (
    <div {...props} className={cx(styles.root, className)}>
      {labelled && <label id={`${ownId}-label`} htmlFor={id} className={styles.label}>{label}</label>}
      {cloneElement(control, {
        id,
        ...(describedBy && { 'aria-describedby': describedBy }),
        ...(notes.errorId && { 'aria-invalid': true }),
      })}
      <Notes {...notes} error={error} description={description} styles={styles} />
    </div>
  )
}
