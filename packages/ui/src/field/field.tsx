import { Children, cloneElement, Fragment, useId, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { field } from '../../styled-system/recipes/field.js'
import { Notes, notesOf, says } from './notes.tsx'

type ControlProps = Pick<ComponentProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The name of the control. Leave it out around a `Checkbox` only, whose own words name it. */
  label?: ReactNode
  /** A hint that stays, such as what the answer is for. */
  description?: ReactNode
  /**
   * What is wrong and how to put it right. Nothing is wrong with `null`, `false`, spaces, or a list or a
   * fragment of only those. A component always counts, also when it renders nothing, so leave it out
   * yourself: `error={hasError ? <Message /> : null}`.
   */
  error?: ReactNode
  /** One `TextField`, `TextArea`, `Select` or `Checkbox`, or a component of your own that hands its props on to one. */
  children: ReactElement<ControlProps>
}

/** Gives a control its name, a hint and an error. */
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
