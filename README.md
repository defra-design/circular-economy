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

This is a design and discovery workspace, not a production service.

## What's here now

**W&CE Manage Account** — how a user authenticates, sets up a Defra account and
organisation record, and is handed over to a service. A clickable onboarding
prototype, plus the journeys, data model and strategy behind it.

**Shared capabilities** — what the regulator needs across the regimes: the
capabilities map, cross-service patterns, and the TO-BE cross-EPR blueprint.

More cross-cutting areas join these as that work starts.

## Two kinds of thing

**Clickable prototypes** — GOV.UK Prototype Kit journeys, built to test with
users. Each is versioned, so earlier rounds of research stay reachable rather
than being edited over.

**Interactive artefacts** — self-contained single-page journey maps,
blueprints, capability matrices and strategy write-ups. For reading and
discussing rather than clicking through, and standalone so they can be shared
or archived on their own.

## Running it

Requires Node.js 22 or later.

```sh
npm install
npm run dev
```

Then open <http://localhost:3000>, which indexes everything published.

| URL | What it is |
|---|---|
| `/manage-account` | Manage Account prototype — pick a version |
| `/Manage Account/index.html` | Manage Account hub: the prototype and its artefacts |
| `/shared/SD/capabilities.html` | Regulator capabilities across waste services |
| `/shared/SD/service-patterns.html` | Cross-service reuse map |
| `/shared/SD/TO-BE_cross-epr-blueprint.html` | TO-BE cross-EPR blueprint |

The local server serves **everything on disk**, including work that is not
published — see [Publishing](#publishing).

## Structure

```
app/
├── assets/                  # SCSS, JavaScript and images
├── routes.js, routes/       # Express routes
└── views/
    ├── index.html           # index of published artefacts
    ├── Manage Account/      # W&CE Manage Account
    │   ├── SD/              # service-design artefacts
    │   ├── prototype/       # versioned clickable prototype
    │   ├── screens/         # screenshots the artefacts embed
    │   └── insights/        # research notes (never published)
    └── shared/              # shared capabilities, cross-service
        ├── SD/              # service-design artefacts
        ├── data/            # source data (never published)
        └── insights/        # research notes (never published)
```

One folder per cross-cutting area, directly in `app/views/`, each keeping its
service-design artefacts in its own `SD/` folder. URLs mirror the folders, so
`app/views/Manage Account/SD/x.html` is served at `/Manage Account/SD/x.html`.

Individual services do not get a folder here — Packaging and Batteries live in
the `epr-producer` prototype, for instance. A few shared artefacts link across
to them; those links do not resolve here, and that is expected.

## Publishing

The site is published from `main`, so anything committed under `app/views` is
public. To keep work in progress private, everything there is ignored by
default and published one file at a time by allowlisting it in
[.gitignore](.gitignore), which documents the process in full.

- **Ask before publishing.** Private by default is the point, not an obstacle.
- **Research is never published.** `insights/` and `data/` stay local.
- **Interactive artefacts are generally published** once they are ready to be
  shared.

## Standards

Built with the [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk)
14.x and [GOV.UK Frontend](https://frontend.design-system.service.gov.uk) 6.x,
following the [GOV.UK Design System](https://design-system.service.gov.uk) and
the [GOV.UK Service Standard](https://www.gov.uk/service-manual/service-standard).
