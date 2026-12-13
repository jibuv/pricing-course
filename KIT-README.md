# Handover: a film-style course kit

Start here. This folder is a complete, tested kit for building a visual, film-style,
self-study course on **any subject**. It was used to build a full 14-episode course; that
course's content has been removed and only the engine, the method and the lessons remain.

**Status:** the engine works (one demo episode, placeholder map, empty glossary, Lab and Forum).
The new course's subject, syllabus and content are still to be decided and built.

## What is in this folder

| File | What it is |
|---|---|
| `README.md` | This handover. |
| `AGENTS.md` | The owner's working rules: plan first, `TODO.md` approved before code, ~200 lines per file, `LEARNINGS.md` each session, `CHANGELOG.md` on completion. **Follow it.** |
| `COURSE-DESIGN.md` | The owner's standing decisions about how a course looks and teaches (apply to every course), plus a section to fill in for this subject. |
| `SYLLABUS.md` | A template: to be agreed with the owner before designing. |
| `PLAYBOOK.md` | The method, step by step, as it worked on the previous course, including running several agents side by side. |
| `LEARNINGS.md` | Lessons carried over from the previous course (append new entries; never overwrite). |
| `ENGINE.md` | How to build, test and view the engine, and how to write scenes, widgets, questions, sheets and More info. |
| `design/` | Templates for the course bible and module designs. Your designs go here. |
| `reference/worked-examples/` | Six examples of the method's documents from an earlier course (on reading an insurer's results). Read them for their form. |
| `src/`, `build/`, `tests/`, `tools/`, `package.json` | The engine, its tests and tools. |

## Your first steps

1. Read `AGENTS.md`, then `COURSE-DESIGN.md`, `PLAYBOOK.md`, `LEARNINGS.md` and `ENGINE.md`.
2. Check the engine runs: `python3 build/build.py`, `npm test`, `sh tools/run_python_tests.sh`.
   Open `dist/index.html` and play the demo (→ steps pages, I opens More info).
3. Ask the owner the open questions below (at most five, in one round).
4. Write `TODO.md` (see `PLAYBOOK.md` for a proven task order) and get it approved.

## Open questions for the owner

1. **Subject, audience and level.** Who is the learner, what do they already know, and what
   should they be able to do at the end?
2. **The syllabus.** Is there a syllabus already, or should one be proposed (`SYLLABUS.md`)?
3. **The running example.** Every course needs one small worked case that can be calculated by
   hand and is reused in every episode (the previous course used a toy model with 10 words).
   What should it be for this subject?
4. **Practice and real-world material.** What do the hands-on guides use (software, data), and
   who supplies real documents for the case bank (quotes must be real, short and linked)?
5. **The story.** What journey does the home-screen map show (the previous course followed one
   prompt through a model)?

## Non-negotiables carried over from the owner

- Film-style, highly visual, colourful; the animation *is* the explanation.
- **Step mode by default:** the course waits on every page until the learner presses →, can go
  back with ←, and shows a page number (scene.beat) so the learner knows where they are.
- **More info notes:** wherever a page's caption cannot cover a concept in depth, the page gets
  a More info note (the ⓘ button) that explains it fully, step by step, in plain words.
- Nothing may sit over the top of the picture; text never overlaps text.
- Every figure comes from a script (`tools/bible/`); none is typed by hand.
- No episode uses a term before the episode that introduces it (`tools/checks/term_order.py`).

## Privacy

Do not send the owner's name, email or other personal details to any outside service.

## Machine facts

Python 3 (standard library only), Node 20 or 22 (built-in test runner), Chromium with
Playwright for the browser checks. No packages to install; any new dependency needs the
owner's approval.
