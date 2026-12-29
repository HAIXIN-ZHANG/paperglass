/**
 * Storybook shows states and devices that the browser at hand does not have right now. Both helpers
 * change the loaded stylesheet instead of copying values, so a story can only show the real rules.
 */

export type Device = 'auto' | 'mouse' | 'touch'

const shown = { ':hover': 'hover', ':active': 'pressed', ':focus-visible': 'focus' } as const
const deviceMedia = { auto: '(hover: hover) and (pointer: fine)', mouse: 'all', touch: 'not all' } as const

const pointerRules = new Set<CSSMediaRule>()

function* rulesIn(container: { cssRules: CSSRuleList }): Generator<CSSRule> {
  for (const rule of container.cssRules) {
    yield rule
    if ('cssRules' in rule) yield* rulesIn(rule as CSSGroupingRule)
  }
}

/** Shows the sizes and the hover of another device than the one at hand. */
export function showDevice(device: Device) {
  for (const sheet of document.styleSheets) {
    for (const rule of rulesIn(sheet)) {
      if (rule instanceof CSSMediaRule && rule.conditionText === deviceMedia.auto) pointerRules.add(rule)
    }
  }
  for (const rule of pointerRules) rule.media.mediaText = deviceMedia[device]
}

/** Lets data-shown="hover | pressed | focus" on an element show that state without a pointer or a key. */
export function allowShownStates() {
  for (const sheet of document.styleSheets) {
    for (const rule of rulesIn(sheet)) {
      if (!(rule instanceof CSSStyleRule) || !rule.selectorText.includes('pg-') || rule.selectorText.includes('data-shown')) continue
      const selector = rule.selectorText.replace(
        /:(?:hover|active|focus-visible)/g,
        (state) => `:is(${state}, [data-shown="${shown[state as keyof typeof shown]}"])`,
      )
      if (selector !== rule.selectorText) rule.selectorText = selector
    }
  }
}
