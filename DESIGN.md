# DESIGN.md: NoIDK

Inherits the fleet design system (`/root/hermes/meta/DESIGN.md`). This file records the project's identity and overrides.

## Identity (2026-12-31)

- **Subject:** the moment nobody can decide where to eat. The app asks a few things and names one restaurant.
- **Signature:** the order slip (`frontend/src/components/Slip.tsx`). The questions are lines on a pad (`OrderPad.tsx`), and the answer is a slip that feeds out of a printer slot (`PickSlip.tsx`). White paper, square corners, a torn lower edge and dashed lines.
- **Mark:** a torn-off slip with a tick (`Mark.tsx`, `public/favicon.svg`).
- **Type:** Inter, self-hosted (`@fontsource-variable/inter`), 400 and 600.
- **Voice:** short and direct. The button says "Pick for me" everywhere. Say only what the backend does: a pick is drawn from the best matches for rating, reviews and distance, and distances count from central Jakarta until the visitor shares a location.

## Layout per screen

| Screen | Job | Layout |
|---|---|---|
| Home | ask the question | the pad with its button above the fold at 360px, then places that fit |
| Pick (`/spin`) | give the answer | the slip, restaurant name largest, then where, price, distance and why |
| Don't make me choose | decide with less thinking | one question at a time, then the same slip |
| Restaurant | check before going | photo and facts, with the menu on a slip with prices |
| Discover | see what others ordered | reviews with a photo, each opens its restaurant |
| Search | find a known place or dish | places and dishes apart |
| Activity, Profile | look back | visits as a list, totals on a slip |

Navigation sits at the bottom on phones and at the top from `md`.

## Token overrides

| Token | Value |
|---|---|
| `primary` | `#A3195B` |
| `primary-hover` | `#8A134C` |
| `primary-active` | `#710F3E` |
| `primary-subtle` | `#FBEAF2` |
| `bg` | `#F4ECF0` |
| `surface-alt` | `#EADFE5` |
| `border` | `#DCCDD5` |
| `border-strong` | `#94818A` |
| `text` | `#2A1C23` |
| `text-muted` | `#62535B` |
| `text-subtle` | `#75666D` |

Added tokens: `duration-enter` (480ms) and the `print` animation.

## Contrast (computed)

| Pair | Ratio |
|---|---|
| white on primary | 7.38:1 |
| primary on bg | 6.36:1 |
| primary on primary-subtle | 6.38:1 |
| text-muted on bg | 6.23:1 |
| text-muted on surface-alt (disabled buttons) | 5.57:1 |
| text-subtle on surface (placeholders) | 5.42:1 |
| border-strong on surface (field borders) | 3.64:1 |
| text on danger-subtle | 14.90:1 |

`danger` fails AA as text, so errors use dark text with a danger border.

## Motion

One animation: the answer slip feeds out of the slot (480ms, ease-out, transform only). It travels its own height, which is more than the fleet's 8px for entrances. That is a deliberate exception for the signature. It starts when the answer is already there and never delays it: there is no waiting animation. Reduced motion shows the slip at once.
