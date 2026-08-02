# The Receipt She Never Got

An interactive short film in the shape of a website. A thank-you letter to my sister.

```bash
npm install && npm run dev
```

Then open <http://localhost:3000>.

## The piece

Six acts, played in order. Nothing needs clicking except the letter, which is
read at your own pace, and the last thing you're asked to do.

| Act | What happens |
| --- | --- |
| **Opening** | Fade up from black. Two lines, alone. |
| **Receipt** | A thermal receipt on a dark desk prints itself line by line, sits there a while, then catches at one corner and burns. |
| **Letter** | The handwritten letter that was behind it the whole time. Scroll to read; the words write themselves as you go. |
| **Credits** | Black. Credits roll, then stop, and say the quiet part. |
| **Finale** | The thank-you. And one last thing to do with it. |
| **Fold** | The letter folds, goes into an envelope, and is sealed in wax. |

The pauses between those are deliberate and are as tuned as the animations —
see `REST` in [`lib/motion.ts`](lib/motion.ts). Shortening them breaks it.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lenis · Lucide.

GSAP was on the table and turned out not to be needed — every animation here is
either a Framer Motion value or a canvas loop, so pulling in a second animation
runtime would have added weight without adding anything.

## How a few things work

**The burn** — [`components/receipt/BurnDefs.tsx`](components/receipt/BurnDefs.tsx)

Fractal noise is added to a radial gradient anchored on one corner of the paper,
then hard-thresholded by a steep `feComponentTransfer`. Sweeping that one
threshold turns a static noise field into a ragged burn line spreading outward
from the corner. Two masks come off the same field: the paper, and the ember
thresholded slightly behind it — so the strip of ember surviving just past the
paper's edge *is* the glowing rim. A three-sine flicker
([`lib/useFlicker.ts`](lib/useFlicker.ts)) widens and narrows that rim, drives
the firelight thrown back onto the desk, and never triggers a React render.

The mask is defined in `objectBoundingBox` units, so one definition fits the
receipt at any size with nothing to recalculate on resize.

**Ash, sparks and smoke** — [`components/atmosphere/AshField.tsx`](components/atmosphere/AshField.tsx)

One canvas, one rAF loop, three particle classes. All of them are emitted from
the same expanding arc the burn mask is cutting — same corner, same radius — so
the fire and its debris can never drift out of agreement. Sparks are drawn as
short streaks along their own path rather than dots, and smoke puffs expand and
thin as they rise.

**Making the receipt look real** — [`components/receipt/`](components/receipt/)

Cutive Mono, whose uneven blotted strokes are much closer to thermal-printer
output than a clean monospace, with Courier Prime behind it for glyphs it lacks.
On top of that: paper fibre under the ink and creases, a coffee ring and two
weak-print patches over it; every line separately rotated, shifted and inked;
roughly a third of the lines carrying a faded band where the head ran weak; the
whole sheet set down slightly askew.

None of that uses `Math.random` — it's all seeded from the text itself
([`lib/random.ts`](lib/random.ts)), so it's identical on the server, on the
client, and between renders.

**The handwriting** — [`lib/handwriting.ts`](lib/handwriting.ts)

`writeOut` turns a sentence into the motion of writing it: you slow down at full
stops, your baseline wanders and gets pulled back, you press hardest at the
start of a phrase and lighten through it, and the gaps between words are never
equal. Pen pressure becomes font weight and ink opacity; the pauses become
per-word delays.

The space between words is a real text node, not a margin — so the letter still
reads, selects and copies as ordinary prose.

**Sound** — [`lib/audio.ts`](lib/audio.ts)

There is no audio file. The piano ambience is synthesised: a felt-piano voice
(fundamental plus two quiet partials under a closing lowpass), a slow Am–F–C–G
progression with humanised timing, and a generated impulse response for room
reverb. The burn crackle is filtered noise grains over a low rumble.

Muted by default. Nothing is constructed until someone asks for sound, so a
visitor who never unmutes never gets an `AudioContext`.

**Fitting the receipt** — [`components/acts/ReceiptAct.tsx`](components/acts/ReceiptAct.tsx)

A real receipt is taller than most screens, and every line on it matters, so the
whole thing scales to fit rather than being truncated. A `ResizeObserver` on the
paper catches the late webfont swap and re-fits.

## Editing it

All the words live in [`lib/content.ts`](lib/content.ts) — the receipt items,
the letter, the credits, the last line. Nothing else needs touching to change
what it says.

The letter is written in a specific voice, with specific details. **Swap those
for your own.** One true detail is worth more than any amount of good writing —
that's the whole difference between a letter and a tribute.

All the pacing lives in [`lib/motion.ts`](lib/motion.ts) (`DUR` for movement,
`REST` for silence) and the `PRINT` schedule in
[`components/receipt/Receipt.tsx`](components/receipt/Receipt.tsx). Every value
is in seconds.

To jump straight to a scene while editing:

```
http://localhost:3000/?act=letter
```

Valid values: `opening`, `receipt`, `letter`, `credits`, `final`, `fold`.

## Accessibility

`prefers-reduced-motion` is honoured throughout: particle canvases don't mount,
Lenis stays off, the print sequence collapses to a single fade, the burn is
shortened, and the fold resolves straight to its closing line. The piece still
tells the whole story, just without the motion.

Every control is a real `<button>`. The skip and continue affordances stay in
the tab order even while they're invisible, and focusing one brings it into
view, so they're never a trap for anyone navigating by keyboard. Scene changes
are announced through a polite live region.

## Performance

The three late acts are code-split and warmed in the background while the letter
is on screen, so they're loaded long before anyone can reach them. Per-frame
work — the burn threshold, the flicker, the particle field — is written to
MotionValues and canvas, never to React state.
