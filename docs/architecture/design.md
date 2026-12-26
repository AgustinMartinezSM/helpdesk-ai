# Design

How HelpDesk AI looks and speaks, and the rules for adding to it. The values
live in `apps/web/src/app/global.css`, and
`apps/web/specs/design-tokens.spec.tsx` measures their contrast on every run.

There is no UI library: CSS custom properties, plus one CSS Module per
component or page.

## In one line

**Ink acts, yellow marks, colour states.**

| Family | What it is                       | Used for                                       | Can it carry meaning? |
| ------ | -------------------------------- | ---------------------------------------------- | --------------------- |
| Action | Ink on light, paper on dark      | Buttons, links, focus                          | No                    |
| Brand  | `#ffee8c`, the same in any theme | The header, title bands, the mark, Helpi       | No                    |
| Status | Blue, amber, green, red          | Request status, priority, errors, confirmation | Yes, always with text |

- Yellow never carries text: on the light page it measures 1.12:1. As a
  surface with ink on top it measures 14.83:1.
- A yellow region declares `data-surface="brand"` and a dark one
  `data-surface="inverted"`. Each brings its own set of tokens, so whatever is
  inside stays readable.
- Neutrals are warm: paper and ink, not grey.
- Inline links are always underlined, because ink alone doesn't tell them
  apart.

## Type

Titles use Sofia Sans Extra Condensed, large, like a shop sign. Everything
longer than a line uses Inter. Gochi Hand appears only on the landing page's
paper notes, which are what people scribble before there is a request.

## The dot, the line and the stop

The mark is a dot, a line and an end stop. The same drawing shows how far a
request has got (`components/ui/request-route.tsx`), and on the landing page a
loose note gains its line and its stop as the reader scrolls
(`components/public/request-story.tsx`).

Leave clear space equal to the height of the stop. The mark is never a speech
bubble, a sparkle, a headset or a robot.

## Helpi

Helpi's face is the mark's dot and stop as two eyes. It does two separate
jobs, and each says which one it is:

- **The guide** is written by hand in `lib/helpi-hints.ts` and chosen by
  route. It has no text input and no loading state, because nothing is
  generated.
- **The AI help on a request** sums up, classifies and drafts. A person applies
  each suggestion, and the panel says where the answers come from.

There is no chat. The guide never covers a control: it hides while a field has
focus and while the mobile menu is open, and a scroll closes it.

## Words

- The product is written in Spanish (es-AR, with _vos_) and in English. Neither
  is a translation of the other. The two dictionaries share one type, so a
  missing key doesn't compile.
- Say what will happen before offering the button: "The code can't be changed
  later. The name can."
- Say what the product does not do where it matters: "We did not send this
  anywhere."
- A refusal says what to do next.
- Use the concrete noun: the branch, the code, fifteen minutes.

| English       | Spanish           | Meaning                             |
| ------------- | ----------------- | ----------------------------------- |
| request       | pedido            | What somebody reports               |
| branch        | sucursal          | A place                             |
| department    | área              | Where the person who asks works     |
| support team  | equipo de soporte | Who resolves it                     |
| service point | puesto            | A till, a desk: "caja 2"            |
| suggestion    | sugerencia        | What the AI gives, never a decision |

Stored values such as role and status keys are never translated. What the
product may claim comes from `lib/product-status.ts`
([ADR 0009](../adr/0009-public-product-status-representation.md)).

## Adding something

- Add a token before adding a value.
- Never remove the focus ring without replacing it. The ring sits on the
  background, not on the control.
- Motion goes inside `prefers-reduced-motion: no-preference`, and the content
  has to be complete without it.
- Public pages stay server components. Push interaction into the smallest
  client component that needs it.
- Check both languages, both themes and a 360px screen.
