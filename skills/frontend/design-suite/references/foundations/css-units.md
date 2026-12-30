# CSS Units

Which unit to use for each property on the web, and why. Do not use `px` for everything. Pick the unit by what the value should follow: nothing, the parent, the screen, the element's own text, or the user's font setting.

> **Platforms.** This file is for CSS, including Tailwind and CSS-in-JS. For iOS, Android, Windows, and Flutter units, see `platform-adaptation.md`, Section 2.

## 1. Quick Choice

| Unit  | Use it for           | It follows                   |
| ----- | -------------------- | ---------------------------- |
| `rem` | Font sizes           | The root font size           |
| `%`   | Layouts and widths   | The parent                   |
| `px`  | Borders and shadows  | Nothing. It is fixed         |
| `vw`  | Full-screen sections | The screen width             |
| `em`  | Button padding       | The font size, and it stacks |

House additions for cases the five units do not settle:

| Case                                  | Use                                                               |
| ------------------------------------- | ----------------------------------------------------------------- |
| Gaps, section padding, card padding   | Spacing tokens, which are in `rem`                                |
| Container limits and breakpoints      | `rem`                                                             |
| Grid tracks that share leftover space | `fr`, written as `minmax(0, 1fr)`                                 |
| Line length of running text           | `ch`, inside the 45 to 75 character range                         |
| Fluid headings                        | `clamp()` mixing `rem` and `vw`, from `type-system.md`, Section 2 |
| Full-height sections                  | `dvh`, never `vh`                                                 |
| Letter spacing                        | `em`                                                              |
| Line height                           | A number with no unit                                             |

## 2. What Each Unit Does

### `px`: fixed

It never changes with the screen, the parent, or the user's font size setting. Browser zoom still enlarges it, but the font size setting does not.

- Right for details that should stay the same: borders, hairlines, outlines, and shadow offsets.
- Wrong for font sizes, because a user who chooses bigger text gets nothing.
- Wrong for layout widths, because a box wider than the screen overflows.

### `%`: follows the parent

- Right for widths and layouts that shrink with their container.
- Pair it with a limit, so a wide screen does not stretch the content: `inline-size: min(100%, 40rem)`.
- A percentage height works only when the parent has a definite height. Prefer stretching the row or `min-block-size`.
- Percentage padding and margin follow the parent's width, on all four sides.

### `vw`: follows the screen width

- Right for full-screen sections and for the fluid part of `clamp()`.
- `100vw` can include the vertical scrollbar, which causes sideways scroll on some desktops. A section that already sits directly in the page fills it with `100%`. Use `100vw` only to break out of a narrower container, and check it with a visible scrollbar.
- Never use `vw` alone for a font size. It ignores the user's font size setting and barely responds to zoom.

### `em`: follows the font size, and stacks

- For `font-size`, one `em` is the parent's font size. For every other property, it is the element's own font size.
- Right for button padding, because the padding grows and shrinks with the label.
- Wrong for font sizes on elements that can nest, because each level multiplies the last. Three nested levels of `1.5em` from 16 px give 16 × 1.5 × 1.5 × 1.5 = 54 px.

### `rem`: follows the root font size

- Predictable at any depth: `1.5rem` is 24 px everywhere when the root is 16 px.
- Grows when the user makes their browser font bigger.
- This works only when the root is left alone. Never set `html { font-size: 16px }` or any other `px` value. Leave it unset, or use `100%`.

## 3. How Each Unit Behaves

| Situation                        | `px`                | `%`                 | `vw`            | `em`                 | `rem` |
| -------------------------------- | ------------------- | ------------------- | --------------- | -------------------- | ----- |
| The screen shrinks               | Stays, can overflow | Fits the parent     | Fits the screen | Stays                | Stays |
| The user makes their font bigger | Ignores it          | Follows the parent  | Ignores it      | Grows                | Grows |
| Elements are nested              | Same                | Follows each parent | Same            | Stacks for font size | Same  |

`rem` and `em` do not shrink with the screen. A wide box in `rem` overflows just as `px` does, so use it as a limit, not as a fixed width.

## 4. Example

```css
.section-title {
  font-size: 2rem; /* follows the user's setting */
}

.card {
  inline-size: 100%; /* follows the parent */
  max-inline-size: 30rem;
  padding: var(--space-6);
  border: 1px solid var(--color-hairline); /* stays crisp */
  box-shadow: 0 2px 8px hsl(var(--shadow-color) / 0.08);
}

.button {
  min-block-size: var(--size-touch);
  padding: 0.75em 1.25em; /* 12 and 20 px at a 16 px label */
  font-size: 1rem;
}

.button-large {
  font-size: 1.25rem; /* padding grows with it */
}

.full-bleed {
  inline-size: 100vw; /* breaks out of a narrower container */
  margin-inline: calc(50% - 50vw);
}
```

## 5. Reading Sizes in Other Files

Other references often state sizes in `px` because they are easy to picture. Those numbers assume a 16 px root. Write them in code with the unit from Section 1: divide by 16 for `rem`, and by the label size for button padding in `em`.

| Stated                            | Written                             |
| --------------------------------- | ----------------------------------- |
| 14 px text                        | `0.875rem`                          |
| 24 px card padding                | `var(--space-6)`, which is `1.5rem` |
| 20 px button padding, 16 px label | `1.25em`                            |
| 1200 px container                 | `max-inline-size: 75rem`            |
| 1 px border                       | `1px`                               |

In Tailwind, `text-sm`, `p-6`, and `max-w-lg` are already in `rem`. The defect is the arbitrary value, such as `text-[14px]` or `w-[600px]`.

Do not convert a whole existing project unless the user asks. Fix the units in the code you are changing, and report the rest.

## 6. Checklist

- [ ] Every font size is in `rem`, or a `clamp()` that mixes `rem` and `vw`.
- [ ] The root font size is not set in `px`.
- [ ] Layout widths use `%`, `fr`, or `min()`, with a limit in `rem`.
- [ ] `px` appears only on borders, outlines, shadows, and similar fine details.
- [ ] Button padding is in `em`.
- [ ] No nested element sets its font size in `em`.
- [ ] `100vw` causes no sideways scroll with a visible scrollbar.
- [ ] With the browser font size raised from 16 to 24 px, text grows and nothing is cut off.
