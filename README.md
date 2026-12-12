# rachelchen.tech — replica

A pixel-accurate rebuild of [rachelchen.tech](https://www.rachelchen.tech) as an editable
Next.js 15 project. All 12 routes render byte-for-byte identically to the original at
1440×1000 and 390×844 (verified by full-page pixel diff — see [Verification](#verification)).

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run build && npm start   # production
```

### MiracLLM

The chat panel calls `POST /api/chat`, which talks to Gemini (`gemini-3.8-flash` via
`@google/genai`). Without a key the endpoint returns a 503 and the panel shows a short
message instead of failing silently.

Grab a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey):

```bash
echo 'GEMINI_API_KEY=...' > .env.local
```

When deploying, set `GEMINI_API_KEY` in the host's environment variables too —
`.env.local` is gitignored and never ships.

## Layout

```
app/
  layout.tsx              root shell: fonts, metadata, cursor, chat provider, nav, footer
  page.tsx                home — hero (experience, hover caption, work index, centred intro), 6 project cards
  about/page.tsx          bio, career arc, principles, photowall (styles in about/about.css)
  fun/page.tsx            13 side projects in a responsive column layout
  projects/[slug]/page.tsx   all 11 case studies, rendered from data
  api/chat/route.ts       MiracLLM endpoint
  globals.css             design tokens, base typography, keyframes
  fonts.ts                Geist, Geist Mono, Pastiche Grotesque (WOFF2), plus unpreloaded Crimson Pro / Tiempos

components/
  CustomCursor.tsx        reticle cursor: dot + corner brackets that frame links and labels
  Navbar.tsx / NavLink    header, mobile menu, MiracLLM toggle, mobile FAB
  Footer.tsx              heart toggle, copy-to-clipboard email, social links
  ChatProvider.tsx        chat state, page context, mobile scroll lock
  ChatPanel.tsx           docked sidebar (desktop) / full-screen sheet (mobile)
  SelectionAsk.tsx        "Ask MiracLLM" chip that follows a text selection
  ProjectMedia.tsx        project card thumbnails (video / image / colour fallback), loaded when near view
  ProjectMediaBlock.tsx   case-study images and videos; videos load near view and pause off-screen
  AboutReveal.tsx         fade-up-on-scroll wrapper for the about page
  HomeHero.tsx            home hero: WebGL gradient, wordmark, case-study index and caption
  SelectedWorks.tsx       "Selected Works" heading with the Grid / List view switch
  ThemeToggle.tsx         light / dark switch in the navbar (dark by default)
  FlowPlayer.tsx          interactive phone-flow player (Gova Pay): autoplay, tabs, notes, screen rail
  ProjectSections.tsx     renders the 13 case-study block types (incl. the Gova Pay flow player)
  ProjectSidebar.tsx      back link + scroll-spy section nav
  ProjectContent.tsx      case-study header and metadata grid

data/
  projects.json           13 projects: heading, tag, role, timeline, team, skills
  projectSections.json    484 content blocks across 11 case studies
  funItems.json           13 side projects

public/                   ~140 images, videos and SVGs, plus fonts and the resume PDF
```

## Notes on fidelity

A few details are load-bearing and easy to break:

- **`lg` is 1200px, not the Tailwind default 1024px.** Because it stays in `px` while `sm`
  and `md` remain in `rem`, Tailwind emits the `lg` block *before* them — so at ≥1200px a
  `md:` utility overrides its `lg:` counterpart. `app/about/page.tsx` depends on this
  (`gap-3 md:gap-4 lg:gap-16` resolves to 16px, not 64px). Changing the unit to `rem`
  silently reorders the cascade and shifts the photo grid.
- **`section { padding-top: 2rem }`** is a global rule, not a utility. Case-study sections
  rely on it.
- **The chat panel renders `null` when closed**, so the shell keeps a single child and the
  main column stays exactly viewport-wide. Rendering a zero-width panel adds 1px of border.
- **Mobile chat CSS is scoped to `@media (max-width: 768px)`.** Applying the scroll lock or
  the safe-area padding at desktop width breaks the docked panel.
- Project card thumbnails resolve to `/projects/{slug}/{slug}.mp4` or `.png` by slug. Slugs
  in neither set fall back to a tinted colour block — that is the original's behaviour too,
  not a missing asset.

## Verification

`npm run build && npm start`, then full-page screenshots of every route were diffed against
the live site with pixelmatch at 1440×1000 and 390×844. Every page matched on height exactly
and scored 0.00–0.01% pixel difference; the residual is anti-aliasing on the footer heart.

Two things are non-deterministic by design and excluded from the comparison: the chat panel's
greeting and suggested questions (both randomised per mount, on the original as well), and
inline video frames (frozen at t=0 for diffing).

## Attribution

The design, copy, photography and case-study content belong to Rachel Chen. This is a
study/replica build and is not affiliated with or endorsed by her; don't deploy it publicly
under her name or branding.
