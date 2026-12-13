# Visual design plan

Version 1, 2026-12-12. Applies to the whole insurance course; module 1 is the first use.
Written with the frontend-design skill's method: plan, check against the brief, then build.

## The brief

The owner's words: modern, highly visual, proper animations, colourful; people should not feel
they are training; it should be like watching a film, with quizzes inside it; no traditional
training layout. Fonts: whatever is available on most PCs.

Subject: a documentary about one insurer's first six years. Audience: underwriters and
portfolio managers. The page's job: hold attention like a film while teaching to expert depth.

## Layout concept: a screen, not a page

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                  THE STAGE (16:9, fills the window)          │
│          one animated picture at a time, edge to edge        │
│                                                              │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ caption, two lines at most, like a subtitle            │  │
│  └────────────────────────────────────────────────────────┘  │
│  ▮▮▮▮▯▯▯▯▯  scene ticks, visible only when the pointer moves │
└──────────────────────────────────────────────────────────────┘
```

- **The stage** is one scalable drawing (1600 x 900 units) that fills the window and keeps its
  shape, with coloured bars above and below on tall screens. There is no header, sidebar,
  card grid or "next" button.
- **Captions** sit in the lower third, left-aligned, two lines at most, replaced beat by beat.
- **Controls** are a film player's: a thin row of scene ticks and pause, replay and back, which
  fade in when the pointer moves and fade out when it rests. Keyboard: space pauses, arrows
  step between scenes.
- **Decision points are freeze frames.** The picture stops, its colours cool, a bright frame
  line is drawn around the stage and a short question appears on the picture itself. The
  learner acts on the drawing, not on a form.
- **The finale quiz** stays on the stage: one case per screen with the working picture large
  and the question small, and a strip of 15 pips for progress.
- **The home screen is the archive shelf,** not a menu. The story begins with an analyst opening
  the company archive, so the course opens on a shelf of 15 box files seen side on. Each spine
  carries its episode number and title in its own colour world. A finished episode's file
  shows a stamp. Choosing a file pulls it off the shelf and the film starts. Any file can be
  taken down in any order.

## Colour

Each episode has its own colour world; the frame around them stays constant.

Course frame:

| Name | Hex | Use |
|---|---|---|
| Archive ink | `#14232B` | Bars above and below the stage, shelf shadows |
| Ledger paper | `#FBF1DC` | Caption text on dark, paper objects |
| Signal white | `#FFFDF7` | Freeze-frame line, focus rings |

Module 1 colour world (warm amber and deep teal; motif: a river and a reservoir):

| Name | Hex | Meaning in the picture |
|---|---|---|
| Deep water | `#0E4A52` | Stage background |
| River teal | `#1F9A9A` | Premium flowing in; the float |
| Amber | `#F4A63A` | Coins, glow, investment income |
| Ember | `#E0492C` | Claims |
| Plum | `#8A4FA0` | Expenses |
| Lime gold | `#C8D85A` | Margin, a correct answer |

Colour always means the same thing within an episode: claims are always ember, expenses always
plum. Every coloured element also carries a text label, so nothing depends on colour alone.

## Type

System fonts only, chosen to be present on most PCs.

- **Captions and titles:** `Georgia, "Times New Roman", serif`. It gives the narration a
  documentary voice and is on almost every Windows and Mac machine.
- **Figures, labels and controls:** `"Segoe UI", system-ui, -apple-system, "Helvetica Neue",
  Arial, sans-serif`, with tabular numerals so numbers do not jitter while they count.
- Scale on the 1600-unit stage: caption 40, on-picture labels 26, large figures 72, episode
  title 96. Sentence case throughout; no all-capitals labels.

## Motion

- The picture is the explanation: quantities are drawn to scale and move from where they come
  from to where they go (premium flows in, claims drain out, the remainder stays).
- One movement at a time, each tied to the caption on screen.
- Numbers count up to their value; they do not just appear.
- Scenes cut or dissolve like film; no slide-in panels.
- With the reduced-motion setting on, movements become cuts and counts become final values.

## What makes it unlike a course

1. It opens on a shelf of files, not a list of lessons.
2. Nothing on screen says "module", "lesson", "slide" or "next"; episodes have titles and years.
3. Questions are asked of the picture: drag the claim onto the timeline, pull the blocks off
   the premium bar.
4. Wrong answers play out their consequence before the film rewinds.

## Check against the brief

- Colourful: each episode is built on a saturated full-bleed background, not on white, cream
  or near-black.
- Film-like: full-screen stage, subtitles, freeze frames, player controls that hide.
- Not a traditional layout: no cards, sidebars, progress bars across the top or numbered
  lesson lists.
- One bold element: the full-bleed animated stage. Captions and controls stay quiet.
- Risk accepted: with system fonts, the type cannot be a distinctive feature, so colour and
  motion carry the identity.
