# Waste and Circular Economy

Home for the **cross-cutting** Waste and Circular Economy (W&CE) system
artefacts and prototypes at Defra — the design work that sits *outside* any one
W&CE service.

The services themselves — Packaging EPR, Batteries, WEEE, reprocessors and
exporters (ReEx), Digital Waste Tracking (DWT), permitting, waste carriers —
are designed and prototyped in their own repos. What lands here is the layer
they all share: the account and identity a user brings to every service, the
organisation record they all read from, and the capabilities the regulator
needs across the whole estate.

If a piece of work only makes sense inside one service, it belongs with that
service. If it spans them, or sits underneath them, it belongs here.

## What's here now

- **W&CE Manage Account** — how a user authenticates, sets up a Defra account
  and organisation record, and is handed over to a service. Includes the
  account-to-service journey, the data model, the Manage Account strategy, and
  a clickable onboarding prototype. Lives in [app/views/DEFRA ID/](app/views/DEFRA%20ID/).
- **Shared capabilities** — what the regulator needs across the regimes:
  the capabilities map, cross-regime service patterns, and the TO-BE cross-EPR
  blueprint. Lives in [app/views/shared/](app/views/shared/).

More cross-cutting areas join these as the work starts.

This is a **design and discovery workspace, not a production service**: clickable
prototypes to test with users, and self-contained interactive artefacts (journey
maps, blueprints, capability matrices, strategy write-ups).

## Running it

Requires Node.js 22 or later.

```sh
npm install
npm run dev
```

Then open <http://localhost:3000>.

The local server serves **everything on disk**, including work that is not
published. That is deliberate — see [Publishing](#publishing) below.

Locally, the main entry points are:

| URL | What it is |
|---|---|
| `/defra-id` | DEFRA ID clickable prototype (redirects to the latest version) |
| `/DEFRA ID/index.html` | Hub page for the DEFRA ID artefacts |
| `/shared/SD/capabilities.html` | Regulator capabilities map |
| `/shared/SD/service-patterns.html` | Cross-regime reuse map |
| `/shared/SD/TO-BE_cross-epr-blueprint.html` | TO-BE cross-EPR blueprint |

## Structure

```
app/
├── assets/                      # SCSS, JavaScript and images
├── routes.js                    # thin entry point, mounts app/routes/*
├── routes/
│   ├── versioned-prototype.js   # helper for versioned prototype URLs
│   └── defra-id.js              # DEFRA ID prototype routes
└── views/
    ├── index.html               # index of published artefacts
    ├── layouts/main.html        # shared layout
    ├── DEFRA ID/                # W&CE Manage Account (identity & account)
    │   ├── index.html           # area landing page
    │   ├── SD/                  # service-design artefacts
    │   ├── prototype/v1-0-0/    # clickable prototype
    │   ├── screens/             # screenshots the artefacts embed
    │   └── insights/            # research notes (never published)
    └── shared/                  # shared capabilities, cross-service
        ├── SD/                  # service-design artefacts
        ├── data/                # source data (never published)
        └── insights/            # research notes (never published)
```

One folder per cross-cutting area, directly in `app/views/`, each keeping its
service-design artefacts in its own `SD/` folder. URLs mirror the folders:
`app/views/DEFRA ID/SD/x.html` is served at `/DEFRA ID/SD/x.html`.

`DEFRA ID/` is the Manage Account area — the folder keeps the name the work
started under.

**Individual services do not get a folder here.** Packaging EPR, Batteries,
ReEx, DWT and the rest are prototyped in their own repos — Packaging and
Batteries in `epr-producer`, for instance. A few shared artefacts still link
across to `../packaging/` and `../batteries/`; those links do not resolve here,
and that is expected rather than a bug to fix.

## Two kinds of thing live here

**Clickable prototypes** are ordinary Prototype Kit pages: Nunjucks templates
extending the shared layout, using GOV.UK Frontend macros, with Express routes
for form handling and branching.

**Interactive artefacts** (journey maps, blueprints, capability matrices) are
bespoke, self-contained single HTML files — inline CSS and JavaScript, no shared
includes, theme-aware and responsive. They are deliberately standalone so they
can be opened, shared or archived on their own.

## Prototypes are versioned

Each version of a prototype lives in its own view folder and is served under a
matching versioned URL:

```
app/views/DEFRA ID/prototype/v1-0-0/start.html
  ->  /defra-id/v1-0-0/start
```

`/defra-id` redirects to the latest version. Adding `v2-0-0` means creating the
folder and adding one entry to the `versions` array in
[app/routes/defra-id.js](app/routes/defra-id.js) — released versions stay
reachable rather than being edited in place.

Bump the version on significant changes: a round of user research, a change of
direction, or anything you would want to be able to point back to. Small fixes
to an unreleased version can go in place.

## Publishing

The site is published from `main`, so **anything committed under
`app/views/` is public**. To keep work in progress private, everything under
that path is ignored by default and files are published one at a time by
allowlisting them in [.gitignore](.gitignore):

```gitignore
app/views/**             # ignore everything...
!app/views/**/           # ...but keep directories traversable
!app/views/index.html    # ...and the kit's own files
!app/views/layouts/**

!app/views/shared/SD/service-patterns.html   # published
```

To publish an artefact:

1. **Ask first.** Publishing is a deliberate decision.
2. Add a `!` line for the exact file under "Published artefacts" in
   `.gitignore`.
3. Add any assets it needs (images, downloads) as their own `!` lines.
4. Add a link to it on `app/views/index.html` in the same change.
5. Check it worked:

   ```sh
   git status --short -uall app/views
   ```

   This should list the file you meant to publish and nothing else. The
   `-uall` matters — without it git collapses the whole tree to a single
   `app/views/` line and you can't see what is actually included.

What gets published:

- **Interactive artefacts are generally published** — a finished artefact is
  meant to be shared.
- **Research is never published.** `insights/` and `data/` are ignored by a
  rule at the bottom of `.gitignore` that wins over everything above it.
- Screenshots an artefact embeds live in `screens/`, which is published as a
  whole folder. They are assets of the artefact, not research.

Allowlist **whole files, not folders**: `!some/folder/**` would publish
everything in it now and everything added to it later. The two exceptions —
`screens/**` and `prototype/**` — are deliberate and commented in
[.gitignore](.gitignore).

Everything outside `app/views/` — routes, assets, config — is tracked normally.
Inside it, only `index.html` and `layouts/` are allowlisted unconditionally.

## Standards

Built with the [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk)
13.x and [GOV.UK Frontend](https://frontend.design-system.service.gov.uk) 5.x,
following the [GOV.UK Design System](https://design-system.service.gov.uk) and
the [GOV.UK Service Standard](https://www.gov.uk/service-manual/service-standard).

Use Design System components and patterns as published; if something genuinely
isn't covered, note what was tried and why it didn't fit.

See [CLAUDE.md](CLAUDE.md) for the working conventions in full.
