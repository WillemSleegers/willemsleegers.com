# Design rules

## Consistency

1. **One definition per kind of element.** Links, buttons, cards, panels, list rows, page titles and dates are each defined once, in a shared component or variant. Pages use that definition and never restyle it.
2. **Same job, same look.** Two elements that do the same job look identical. If two elements look different, they do different jobs.
3. **Values come from a scale.** Colours, corner radii, spacing and text sizes come from a small fixed set. No one-off values.
4. **Alignment is shared.** Items on one row have the same height, top edge and text baseline. Pages share the same content width and left edge.
5. **Spacing shows what belongs together.** Things that belong together sit closer than things that don't: a heading sits closer to its text than to the section above it.
6. **Decoration needs a job.** No icons, arrows, separators or pills unless they replace words or carry information.
7. **Accessibility is the minimum.** Text contrast meets WCAG AA, every focusable element shows the same visible focus outline, and nothing is wider than a phone screen.

## Enforcement

8. **Every rule has an automatic check.** A rule that is checked only by memory or by eye will drift.
9. **Check every property, state and context.** Compare everything visible: size, padding, corners, border, background, shadow, colour, typeface, alignment. Do this in every state (default, hover, focus, open), in light and dark mode, and at phone and desktop width.
10. **Check the whole site.** A shared component appears on many pages, so a change to one page is checked on all of them.
11. **Measure; don't eyeball.** Settle a question by measuring the rendered page. Screenshots can mislead.
12. **A new problem becomes a check first.** Write a check that fails on the problem, then fix the problem, then confirm the check passes.
13. **Fix the source, then search for repeats.** Fix the shared definition, not the one instance, and look for the same error elsewhere.

## Status

`pnpm audit:ui` covers rules 4 and 10, and rule 7: focus outlines, page width, and contrast and other accessibility problems (with axe, in light and dark mode). It also checks that panels, page titles, dates, tag links and running text look the same everywhere (part of rules 1 and 2), that the phone navigation fits and is easy to tap, that every plot in a post follows dark mode and has a caption or alt text, that it can be enlarged and then fits on the screen, and that long posts have a table of contents that matches their headings. It opens every page at 1280, 1024, 768 and 320px.

Still to implement:

- **Automatic runs:** the audit doesn't run unless someone starts it (rule 8). Run it before every push with a git hook.
- **Missing states and contexts (rule 9):**
  - dark mode, other than contrast
  - hover states other than those of cards, navigation and the table of contents
  - the open search dialog
- **One-off values (rule 3):** a check that flags arbitrary values such as `pt-[1.5px]` or `text-[0.9375rem]` outside the shared variants.
