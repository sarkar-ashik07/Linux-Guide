# @linuxguide/web

The Next.js front end. App Router, TypeScript strict, Tailwind v4.

```bash
pnpm dev
```

## Hostinger shared hosting

Run `pnpm --filter @linuxguide/web build` from the repository root. Next.js
generates a static site in `apps/web/out/`; TypeScript and React are compiled
to browser JavaScript, so the hosting account does not need Node.js or pnpm.

Upload **the contents** of `apps/web/out/` to the site's `public_html/`
directory in Hostinger File Manager. `index.html`, `_next/`, `learning/`,
the SQL WASM files, and the hidden `.htaccess` file must all be directly
inside `public_html/`. If using a ZIP archive, extract it there and check that
the files did not end up inside an extra `out/` folder. Replace the prior build's
files when deploying updates so old hashed `_next` assets do not accumulate.

This assumes the site is hosted at the domain root. Before publishing, update
the `linuxguide.app` URLs in `src/app/layout.tsx`, `src/app/sitemap.ts`, and
`src/app/robots.ts` if your domain is different. Progress is stored in each
visitor's browser; it is not shared between devices.

For a local check of the exported site, run `node apps/web/scripts/serve-static.mjs`
from the repository root and open `http://localhost:3100`.

## Server and client split

Lesson pages are **server components**. Prose, the command table, headings and structured
data ship as HTML with no JavaScript attached, because organic search is the growth channel
for this product and a client-rendered lesson is worth nothing to it. An e2e test fetches a
lesson without JavaScript and asserts the prose is in the response.

Only the interactive parts are client islands: `LessonRunner`, `Terminal`, `SiteHeader`, the
review page.

`LessonRunner` takes a **lesson id, not a lesson**. Objective checks are functions, and
functions cannot cross the server/client boundary — so the client looks the lesson up from
the same static registry rather than receiving it as a serialised prop.

## Progress

Local-first. A beginner must be able to start without an account; nothing kills a first
session faster than a signup wall.

`ProgressRepository` is the seam. `LocalProgressRepository` reads browser storage and fails
closed on anything it does not recognise. A remote implementation slots in behind the same
interface when accounts arrive, with local staying the write-through cache.

State loads **after mount, never during render**, so the server and first client paint always
agree. Anything showing progress must respect `hydrated` or it flashes the wrong state.

> That rule has teeth: drills originally seeded `useState` from stored progress, which had
> already run empty by the time storage loaded — so a passed drill came back blank after a
> reload. `DrillCard` now adopts a late-arriving answer via an effect, and skips it once the
> learner has typed. A "progress survives a reload" e2e test caught it.

## The terminal

`Terminal` owns a `Shell` instance and renders its output. The emulator emits **real ANSI
escape codes**, so the renderer is a general ANSI parser rather than a pile of special cases
— `clear` works because it emits a real erase sequence, not because of a magic flag.

Supports command history with the arrow keys and `Ctrl-L`. Output is a live region so screen
readers announce it.

## Design

Amber phosphor. The obvious palette for a Linux product is matrix green on black; amber is
the other classic CRT phosphor, less worn out, and warmer to read for the length of a lesson.

Light theme is a manual page — warm paper, serif prose. The terminal stays dark in both
themes, because a terminal is a terminal. Type pairs monospace for everything structural
with a Palatino/Georgia serif for prose: the terminal and the manual, which is where Linux
is actually learned.

Theme follows the OS by default; the toggle stamps `data-theme` on the root and wins in both
directions. An inline script applies the stored choice before first paint, which is what
avoids the dark-mode flash.

## Testing

| Command         | Covers                                                     |
| --------------- | ---------------------------------------------------------- |
| `pnpm test`     | Spaced repetition and the ANSI parser — pure logic, no DOM |
| `pnpm test:e2e` | Seven journeys against a **production build**              |

The e2e suite runs `next build` first, so what CI verifies is what ships. It covers the
journey that matters: complete a drill, run real commands, tick objectives off, reload, and
find your progress still there.
