/**
 * What the browser says about an answer, in its own language. A component has no words of its own, so it lets an
 * input that is not on the page say them.
 */
export function browserSays(attributes: Record<string, string>) {
  const input = document.createElement('input')
  for (const [name, value] of Object.entries(attributes)) input.setAttribute(name, value)
  return input.validationMessage
}
