# CLAUDE.md

Working conventions for this repo. See [README.md](README.md) for what the repo
is and how to run it.

## What this is

Home for the **cross-cutting** Waste and Circular Economy (W&CE) system
artefacts and prototypes at Defra — clickable GOV.UK prototypes and
self-contained interactive artefacts covering the design work that sits
*outside* any one W&CE service.

The services themselves — Packaging EPR, Batteries, WEEE, reprocessors and
exporters (ReEx), Digital Waste Tracking (DWT), permitting, waste carriers —
are prototyped in their own repos. What belongs here is the layer they share:
the account and identity a user brings to every service, the organisation
record they read from, and the capabilities the regulator needs across the
estate.

**Use this as the test when deciding whether something belongs here.** If it
only makes sense inside one service, it goes with that service. If it spans
them, or sits underneath them, it goes here. Don't create a folder for an
individual service.

Currently that is two areas:

- **W&CE Manage Account** — `app/views/Manage Account/`. Authentication, account
  and organisation-record set-up, and handover into a service.
- **Shared capabilities** — `app/views/shared/`. Regulator capabilities across
  the regimes, cross-service patterns, and the TO-BE cross-EPR blueprint.

It is **not a production service**. Prototypes exist to be tested with users and
thrown away. Don't add production concerns — real authentication, databases,
error monitoring, build pipelines, test suites — unless asked.

## Stack

- GOV.UK Prototype Kit 14.x (Express 5)
- GOV.UK Frontend **6.x** — pinned to 6.5.1
- Nunjucks templates with a **`.html`** extension, not `.njk`
- Express routes in `app/routes/`

The repo moved from Frontend 5.11.0 (kit 13.20.2, common-templates 2.0.1) to
Frontend 6 to get the interruption panel, which first shipped in 6.4.0.
`@govuk-prototype-kit/common-templates` is held at 3.0.1, which needs Frontend
6. Don't let `npm update` move any of these without a deliberate decision.
Express 5 route paths need the `{/:page}` form for an optional parameter, not
`/:page?`.

## Folder structure

```
app/
├── assets/
│   ├── javascripts/application.js
│   └── sass/application.scss
├── config.json                  # service name, plugin config
├── data/session-data-defaults.js
├── filters.js                   # custom Nunjucks filters
├── routes.js                    # entry point; static area mounts + routes/*
├── routes/
│   ├── versioned-prototype.js   # helper for versioned prototype URLs
│   └── manage-account.js        # Manage Account prototype routes
└── views/
    ├── index.html               # index of PUBLISHED artefacts only
    ├── layouts/main.html
    ├── Manage Account/                    # an area folder
    │   ├── index.html                     # area landing page
    │   ├── SD/                            # service-design artefacts
    │   │   ├── DEFRA-ID_account-to-service_journey.html
    │   │   ├── DEFRA-ID_data-model.html
    │   │   ├── DEFRA-ID_handover-sequence.html
    │   │   ├── DEFRA-ID_manage-account-strategy.html
    │   │   ├── DEFRA-ID_manage-account-flow.html
    │   │   └── ReEx_onboarding_data-reuse.html
    │   ├── prototype/v1-0-0/              # versioned clickable prototype
    │   │   ├── _layout.html               # prototype layout
    │   │   ├── apply/                     # scenario 1 — register for ReEx
    │   │   ├── confirm/                   # scenario 2 — approved person
    │   │   ├── wce/                       # scenario 3 — manage account
    │   │   └── shared/                    # sign-in / create-account steps
    │   ├── screens/                       # screenshots the artefacts embed
    │   ├── insights/                      # research notes, .md (never public)
    │   └── jira-tickets.html              # delivery tracking (never public)
    └── shared/                            # cross-regime area
        ├── index.html                     # area landing page (Regulator Tooling)
        ├── CLAUDE.md, README.md           # scoped docs for this folder
        ├── SD/
        │   ├── capabilities.html          # 39 regulator capabilities
        │   ├── service-patterns.html      # cross-regime reuse map
        │   ├── roadmaps.html
        │   └── TO-BE_cross-epr-blueprint.html
        ├── data/                          # capabilities.json etc. (never public)
        └── insights/                      # research notes (never public)
```

**Area folders sit directly in `app/views/`.** Each holds its service-design
artefacts in its own `SD/` folder, alongside whatever else that area needs —
a prototype, screenshots, research notes. A new *cross-cutting* area gets a
sibling folder; work that spans everything goes in `shared/`. Individual
services don't get a folder here — see the test above.

URLs mirror the folders: `app/views/Manage Account/SD/x.html` is served at
`/Manage Account/SD/x.html`.

`app/views/shared/` has its own `CLAUDE.md` and `README.md` covering that
folder in more detail. Read them when working in there; they apply alongside
this file.

`app/routes.js` mounts every area folder with `express.static`, discovered by
reading `app/views` rather than hard-coded — so a new area folder serves
without touching that file. The kit treats `app/views` as templates rather
than static files, so without those mounts the screenshots 404 in the browser
even though they are on disk. It serves whatever is on disk locally and has no
effect on what gets published.

An area whose name contains a space is mounted **twice**, under both the raw
and percent-encoded name. Express matches a mount path against the still-encoded
URL, so `/Manage Account` alone never matches the browser's
`/Manage%20Account/…` and every image in that area 404s. Don't remove the
encoded mount.

Packaging EPR and Batteries are **not** in this repo — they are services, so
they live in the `epr-producer` prototype
(`producer-responsibility-prototype`). A few shared artefacts still link to
`../packaging/` and `../batteries/`; those links are dead here by design.
Don't "fix" them by copying those regimes in — that would undo the split this
repo exists to make.

`Manage Account` contains a space. Quote paths in shell commands, and note the
space appears in URLs as `%20` (`/Manage%20Account/SD/…`) — encode it in hrefs,
and expect the extra mount above.

## Two kinds of thing live here

**Clickable prototypes** — Nunjucks templates extending `layouts/main.html`,
using GOV.UK Frontend macros, with Express routes for form handling and
branching. These are versioned (below).

**Interactive artefacts** — journey maps, blueprints, capability matrices,
strategy write-ups. Bespoke, **self-contained single HTML files**: inline CSS
and JavaScript, no shared includes, no external requests. Theme-aware
(`prefers-color-scheme`) and responsive. They are standalone so they can be
opened, shared or archived on their own — don't "helpfully" refactor them onto
the shared layout or extract common CSS.

## Versioned prototypes

Each version lives in its own view folder, served under a matching URL:

```
app/views/Manage Account/prototype/v1-0-0/start.html
  ->  /manage-account/v1-0-0/start
```

`app/routes/versioned-prototype.js` handles this generically. A prototype's
route file passes a URL prefix, a view root and an ordered version list; the
last entry is the latest, and the bare prefix redirects to it. Any page added
to a version folder is served without touching the routes.

`/<urlPrefix>` (e.g. `/manage-account`) renders a **version page** listing every
version as a GOV.UK summary card — date edited, status, and a link in. It does
not redirect to the latest. The template is `<viewRoot>/index.html`, e.g.
`app/views/Manage Account/prototype/index.html`.

**Adding a version**: create the folder, then append an entry to `versions` in
the prototype's route file:

```js
{ id: 'v2-0-0', updated: '2026-09-01', status: 'DESIGN', summary: '…' }
```

`updated` is an ISO date rendered by the `govukDate` filter; `status` is
`DESIGN`, `TESTED` or `DEV` and picks the tag colour. **Both are
hand-maintained — nothing derives them from the files.** Update them when the
version changes, or the version page quietly lies. A bare string
(`'v1-0-0'`) still works and just shows no metadata.

What each status means (blue, green and yellow tags respectively; any other
value renders a grey tag):

- `DESIGN` — a design prototype that is still being iterated and has not yet
  been through user research. Free to change in place until it is tested.
- `TESTED` — the version has been used in user research. From here it is a
  record of what was tested: don't edit it in place, start a new version.
- `DEV` — the design has been handed to a delivery team to build. The
  prototype is the reference for what was agreed, not a working draft.

**Adding a prototype**: create `app/routes/<name>.js` calling
`mountVersionedPrototype`, and require it from `app/routes.js`.

Bump the version on significant changes — a round of research, a change of
direction, anything worth pointing back to. Don't edit a released version in
place. Version folders use dashes (`v1-0-0`) because they're URL segments.

Templates get `prototype.version`, `prototype.versions` and `prototype.latest`
in `res.locals`, so a page can show its version and link to the others.

## Publishing — the allowlist

**The site is published from `main`, so anything committed under
`app/views/` is public.** Everything there is ignored by default in
`.gitignore` and published one file at a time.

**Ask before publishing anything.** Work in progress stays private by default.
This is the rule that matters most in this repo — an unasked-for `!` line puts
unfinished work on a public site.

To publish, once agreed:

1. Add a `!` line for the exact file under "Published artefacts" in
   `.gitignore`.
2. Add any assets it needs (images, downloads) as their own `!` lines.
3. Add a link to it on `app/views/index.html` in the same change.
4. Verify with `git status --short -uall app/views` — it should list the
   file you meant to publish and nothing else. The `-uall` matters: without
   it git collapses the tree to a single `app/views/` line and hides what
   is actually included. (`git check-ignore -q <path>` exits 1 for a file
   that will publish, 0 for one that stays private — note it does not print
   anything with `-q`, and with `-v` it prints the matching `!` rule.)

What gets published:

- **Interactive artefacts are generally published.** A finished artefact is
  meant to be shared, so allowlist it unless there's a reason not to.
- **Research is never published.** Everything under `insights/` and `data/` is
  ignored by a rule at the bottom of `.gitignore` that wins over anything above
  it. Notes, interview write-ups and source datasets stay local, full stop.
- `jira-tickets.html` is deliberately private — delivery tracking, not a design
  artefact.

**Screenshots live in `screens/`, not `insights/screens/`.** Images an artefact
embeds are part of that artefact, not research, so they sit in a folder that
gets published as a whole. Don't move them back under `insights/` — that puts
published pages and ignored assets in the same tree and the images 404 on the
site. If a screenshot must not be public, keep it out of `screens/`.

Rules:

- Allowlist **whole files, not folders** — with two deliberate exceptions,
  `screens/**` and `prototype/**`, each commented in `.gitignore` explaining
  why. Everywhere else, `!some/folder/**` publishes drafts you haven't looked
  at yet.
- **Don't try to derive a per-file image allowlist by reading the source.**
  Several artefacts build image URLs in JavaScript, so a static read misses
  them and the artefact ships with broken images. This has already happened
  once.
- Never `git add -f` under `app/views/` — it bypasses the whole mechanism.
- `app/views/index.html` is public: only link allowlisted artefacts. Linking an
  unpublished one gives a dead link and leaks the name of unfinished work.
- The two `!app/views/**/` and the kit-file lines exist so git can see
  inside ignored directories. Don't remove them — allowlisted files become
  invisible without them.
- Everything outside `app/views/` — routes, assets, config — is tracked normally.

## GOV.UK standards

Follow the [GOV.UK Design System](https://design-system.service.gov.uk) and the
[GOV.UK Service Standard](https://www.gov.uk/service-manual/service-standard).

- **Frontend 6.x macros only.** Import macros
  (`{% from "govuk/components/button/macro.njk" import govukButton %}`) rather
  than hand-writing component markup. Don't copy markup from Frontend 5 docs —
  the class names differ.
- Use published components and patterns as they are. If something genuinely
  isn't covered, say what was tried and why it didn't fit rather than inventing
  a component silently.
- **One thing per page.** Page title = the `<h1>`, and the `<title>` matches it.
  Error pages prefix the title with `Error: `.
- **GOV.UK content style**: sentence case, plain English, active voice, second
  person. No jargon and no acronyms on first use — write "extended producer
  responsibility (EPR)" the first time.
- **Accessibility is not optional.** Semantic HTML, one `<h1>`, labelled inputs,
  error summary linked to the fields it names, visible focus states, no
  colour-only meaning. Interactive artefacts must be keyboard operable and hold
  contrast in both light and dark themes.
- Standard back links, "Continue" buttons, check-your-answers before submit, and
  a confirmation page at the end of a journey.
- Prototypes are for research, so use realistic content. Make it obvious data is
  fake (Defra-safe example names, not real organisations) — flag it if a
  prototype needs a banner saying it isn't a real service.

## Working conventions

- Match the surrounding code — comment density, naming, indentation. Two-space
  indent, no semicolon-free rewrites of existing JS.
- Prefer adding a view over adding a route. The kit serves any page in a version
  folder automatically; routes are for form handling and branching.
- Keep `app/routes.js` thin — logic goes in `app/routes/`.
- Use session data (`req.session.data`) for anything that persists across pages.
  Set defaults in `app/data/session-data-defaults.js`.
- Don't commit `node_modules/`, `.tmp/` or `.env`.
