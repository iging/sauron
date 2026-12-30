# Anti-Slop Core Rules

Five fixes that separate a designed result from a generated one. They apply to every design made with this suite: web pages, app screens, desktop windows, business systems, slides, posters, social images, and brand boards.

AI output tends to fail in the same five ways. It gives everything equal emphasis, fills every gap, sets type carelessly, decorates without a reason, and drifts in style from one piece to the next. Each fix below names the failure, the rules, how to apply them, and a check that can fail.

A brand preset, token pack, or style skill may change how a rule looks. It may not switch a rule off.

## How to Use This File

1. **Before designing:** write down the one message, the most important element, and the reading order.
2. **While designing:** apply the fixes in order. Hierarchy and layout come first because they decide what stays on the page.
3. **Before delivery:** run the checklist in the last section on the rendered result, not on the code or the prompt.

When reviewing a design you were not asked to change, report each failure with its fix number and location. Do not edit.

When building from an approved image or design file, match it. Report any failure you see in it and ask before departing from it.

## Fix 01: Visual Hierarchy

**Failure:** everything screams for attention, so nothing gets noticed.

**Rules**

- Make the most important element bigger.
- Tone down the supporting text.
- Create a clear reading order.

**How to apply**

- Name the most important element first. If two elements compete for the title, choose one.
- Make the size difference obvious. A heading slightly larger than its neighbour reads as a mistake, not as a level.
- Tone down support with smaller size, lighter weight, or a quieter colour. It must still pass the contrast minimum, so quiet never means unreadable.
- Lower the loud elements before raising the important one. Making everything bigger brings the problem back.
- Plan the order as first, second, third. Three levels are enough for one view.
- Keep one primary action per view. Every other action looks secondary.

**Signs of AI output:** several filled buttons side by side, bold text in every paragraph, a badge, icon, and accent colour on every card, all headings at nearly the same size.

**Check:** blur the design or step back from it. The first thing you notice is the element you named, and the second is the one you planned to come next.

Detail: `layout-and-spacing-system.md`, Section 1.

## Fix 02: Simple Layout

**Failure:** too much on the screen dilutes a powerful brand.

**Rules**

- Remove non-essential elements.
- Give the product room to breathe.
- Let one clear message lead.

**How to apply**

- Write the message as one sentence. An element that does not support it moves to another section or screen, or goes away.
- Give the product, or the main content, the largest clear area. Do not fill the space around it because it looks empty.
- Use more space between groups than inside them, so grouping shows without extra boxes and lines.
- Give each section or screen one job. Split a section that has two.
- For dashboards and work tools, simple means organised, not sparse. Keep the data the person needs, group it, and remove what they never act on.

**Signs of AI output:** a hero with a badge, headline, paragraph, three buttons, a logo strip, and a stat row all at once. Feature grids padded to six items when the product has three. A section added because pages usually have one.

**Check:** cover one element at a time. If the message and the task survive without it, remove it. Then ask what the view says. The answer is one sentence.

Detail: `layout-and-spacing-system.md`, Sections 2 and 3.

## Fix 03: Typography

**Failure:** the font gets blamed for poor setting. Don't change the font. Fix how you're using it.

**Rules**

- Adjust line spacing.
- Keep lines 45 to 75 characters long.
- Create clear contrast between headings and body text.

**How to apply**

- Keep the font the brand or project already uses. Correct size, weight, line spacing, and line length first.
- Choose a font only when the project has none, or when the user asks for a new one. Then follow `../styles/anti-slop-ui-rules.md`, Section 3.
- Give body text open line spacing, about 1.5 to 1.7. Give large headings tight line spacing, about 1.0 to 1.2.
- Treat 45 to 75 characters as the limits for running text. Aim for about 65. Phones may fall below 45 at a readable size, so never shrink text to reach the count.
- Separate headings from body with at least two of size, weight, and colour.
- Put more space above a heading than below it, so it belongs to the text that follows.

**Signs of AI output:** paragraphs that run the full width of a desktop page, the same line spacing on headings and body, long centred paragraphs, a new font swapped in to fix a spacing problem.

**Check:** count the characters in the longest line of body text. Then view the design in greyscale. Headings and body are still easy to tell apart.

Detail: `type-system.md`, Sections 2 to 6.

## Fix 04: Remove What Doesn't Belong

**Failure:** extra elements don't always add value.

**Rules**

- Remove decorative shapes that add nothing.
- Cut repeated information.

**How to apply**

- Every element has a job: it informs, guides, groups, gives feedback, or carries the brand. Name the job or remove the element.
- A shape that belongs to the brand system, such as a pattern drawn from the logo, has a job. A floating blob, glow, or random line does not.
- Say each thing once. Watch for a label that repeats the heading, a paragraph that restates it, and the same claim in two sections.
- Remove an icon that only repeats the word beside it, unless it helps people scan a list or navigation.
- Repeat on purpose only where it helps the person act, such as the main action at the end of a long page.
- Never cut labels, error messages, focus indicators, alternative text, legal text, or warnings to look cleaner. They have a job.

**Signs of AI output:** gradient blobs, sparkles, grid or dot backgrounds, a small uppercase label above every heading, an icon in a tinted square on every card, a subtitle that says the title again.

**Check:** point at any element and state its job in a few words. Read only the headings and first sentences in order. No idea appears twice.

Detail: `../styles/anti-slop-ui-rules.md`, Section 13.

## Fix 05: Consistent Brand System

**Failure:** a scattered look makes a brand feel unprofessional.

**Rules**

- Use a consistent logo, colours, and typography.
- Keep the same visual style across all touchpoints.
- Build a clear and recognizable brand world.

**How to apply**

- Look for an existing system first: a brand guide, `DESIGN.md`, token files, a live site, or earlier pieces. Extend it instead of starting another one.
- Use the supplied logo file. Do not redraw, recolour, stretch, or invent one. If it is missing, leave a marked slot and ask for it.
- Take every colour, size, radius, and shadow from tokens. A one-off value is where drift starts.
- Keep one icon set, one image treatment, one corner style, and one tone of voice.
- List the touchpoints in scope, such as website, app, emails, slides, social posts, and print. The same elements identify the brand on each one, adapted to its format.
- Define the brand world in a few repeatable parts: colour, type, shape, imagery, and voice. Take them from the subject and its audience, not from a trend.
- When generating several images or screens, repeat the same style description in every prompt and compare the results side by side.

**Signs of AI output:** each screen in a slightly different blue, mixed icon styles, photos beside 3D renders beside flat drawings, a logo that changes between images, a look any company could use.

**Check:** place all pieces side by side and cover the logo. They still look like one brand, and not like a competitor.

Detail: `design-tokens-sheet.md`, `colour-system.md`, and `../../01-foundations/build-visual-identity/SKILL.md`.

## When Rules Pull Against Each Other

| Conflict                                        | Decision                                                          |
| ----------------------------------------------- | ----------------------------------------------------------------- |
| A cleaner look against accessibility            | Accessibility wins. See `accessibility-baseline.md`               |
| A cleaner look against content the person needs | Keep the content. Group it or reveal it in steps                  |
| A generic brand font against more character     | Keep the brand font. Get character from size, weight, and spacing |
| A bold style against simple layout              | Keep the style. Reduce the number of elements that use it         |
| An approved design against these rules          | Keep the approved design. Report the conflict and ask             |

## Checklist

Mark each line pass or fail on the rendered result. Fix every failure before delivery, or report it when the task is a review.

- [ ] **01** The most important element is the biggest or strongest thing in view.
- [ ] **01** Supporting text is quieter and still readable.
- [ ] **01** The reading order matches the planned first, second, and third.
- [ ] **02** One message leads, and it fits in one sentence.
- [ ] **02** Non-essential elements are gone.
- [ ] **02** The product or main content has clear space around it.
- [ ] **03** The existing font is kept, unless there was none or a change was requested.
- [ ] **03** Line spacing suits the text size.
- [ ] **03** Running text stays within 45 to 75 characters per line, apart from narrow phones.
- [ ] **03** Headings and body text are clearly different in greyscale.
- [ ] **04** Every decorative shape has a stated job.
- [ ] **04** No information is repeated without a reason.
- [ ] **05** Logo, colours, and typography match the brand system.
- [ ] **05** Every touchpoint in scope shares the same visual style.
- [ ] **05** The set is recognizable as one brand with the logo covered.
