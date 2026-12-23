---
name: component-typography
description: The label, description and required-marker styles every znode component must follow, and the one place to change them. Use whenever you create, change, restyle or review a component in src/components or FieldFrame, or are asked to change or check label or description size, bold text, subtitles or required markers.
---

# Labels, descriptions and the required marker

These rules apply to every component, whatever its tier, and to every `FieldFrame` variant.

## Change them in one place

The size and weight live in `src/styles/theme.css`. To change them everywhere, edit that one line; don't touch the
components.

| Part                  | Token                | Size | Weight token                      | Weight       |
| --------------------- | -------------------- | ---- | --------------------------------- | ------------ |
| Label, heading        | `--text-label`       | 14px | `--text-label--font-weight`       | 500 (medium) |
| Description, subtitle | `--text-description` | 13px | `--text-description--font-weight` | 400          |

The line heights are ratios, so they follow the size.

## Use them in components

| Part            | Classes                                                                |
| --------------- | ---------------------------------------------------------------------- |
| Label           | `text-label text-foreground`                                           |
| Description     | `text-description text-muted-foreground`                               |
| Required marker | `<span aria-hidden="true" className="ms-0.5 text-danger-600">*</span>` |

1. **Never set a size, line height or weight on a label or description.** No `text-p-sm`, `text-[13px]`, `leading-*`,
   `font-medium` or `font-bold` beside these classes: it would stop the token from reaching that component.
2. **Labels are medium (500), never bold**, including an `h2` or `h3`. The weight comes from the token. A question heading and a field label look the same.
3. **The red star is the only visible sign that a field is mandatory.** No "(required)" text, bold label, coloured
   border or badge. Keep `required` / `aria-required` on the control so screen readers announce it.
4. **Use `FieldFrame`** for a field's label, star and description, and pass it `required`. A component that can't use it
   (a display component, a card header) uses the classes above.

The same rules cover the heading and subtitle of a card or section inside a component, e.g. each card in SummaryCards.
They don't cover text inside a control or its data: button and drop-area text, options and their descriptions, table
column headings, tabs, badges, key caps and figures.

## Checking components

Check what renders, not only the class names: read `font-size` and `font-weight` with `getComputedStyle` in Storybook
for the label and description of each story, and look for the star in each `Required` story. To prove that a component
follows the tokens, set `--text-label` on `document.documentElement` and check that its label changes.
