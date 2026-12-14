//
// Route entry point.
//
// Keep this file thin — it exists only to mount the routers in app/routes/.
// Add a new file in app/routes/ and require it below; each of those files
// exports a function that takes the shared router.
//
// For guidance on how to create routes see:
// https://prototype-kit.service.gov.uk/docs/create-routes
//

const fs = require('fs')
const path = require('path')
const express = require('express')
const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()

// Serve each area folder in app/views as static files, at a URL matching its
// name — so app/views/Manage Account/SD/x.html is served at /Manage Account/SD/x.html.
//
// The interactive artefacts are self-contained HTML that reference their own
// images (../screens/…) with relative paths. The kit treats app/views as
// templates rather than static files, so without this those images 404 in the
// browser even though they are on disk.
//
// Discovered rather than hard-coded, so a new regime folder (weee/, dwt/…)
// works without touching this file. `layouts` is skipped because it holds
// templates, not servable pages.
const VIEWS = path.join(__dirname, 'views')

// The accessible autocomplete script and styles, served from node_modules so the prototype
// pages can load them. Used where a person picks one name from a long list.
router.use('/vendor/accessible-autocomplete', express.static(path.join(__dirname, '..', 'node_modules', 'accessible-autocomplete', 'dist')))
const NOT_AREAS = ['layouts']

// A mount path is matched against the raw (still percent-encoded) URL, so an
// area whose name contains a space — "DEFRA ID" — needs the encoded form too,
// or the browser's /Manage%20Account/… never matches and its images 404.
fs.readdirSync(VIEWS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !NOT_AREAS.includes(entry.name))
  .forEach((area) => {
    const serve = express.static(path.join(VIEWS, area.name))
    const encoded = encodeURIComponent(area.name)

    router.use(`/${area.name}`, serve)
    if (encoded !== area.name) router.use(`/${encoded}`, serve)
  })

// This serves whatever is on disk locally. It does not affect what is
// published — only allowlisted files are committed, so only those exist on the
// published site. See the allowlist in .gitignore.

// Site chrome
require('./routes/clear-data')(router)

// Prototypes
require('./routes/manage-account')(router)
require('./routes/outside-journeys')(router)
require('./routes/create-account')(router)
require('./routes/manage-account-journey')(router)
require('./routes/manage-account-services')(router)
require('./routes/create-account-1-1-0')(router)
require('./routes/manage-account-journey-1-1-0')(router)
require('./routes/manage-account-services-1-1-0')(router)
// Private work in progress: the route file is git-ignored, so only mount it
// where it exists. Everyone else's clone starts without it.
if (fs.existsSync(require('path').join(__dirname, 'routes', 'organisation-profile.js'))) {
  require('./routes/organisation-profile')(router)
}
if (fs.existsSync(require('path').join(__dirname, 'routes', 'organisation-profile-1-1-0.js'))) {
  require('./routes/organisation-profile-1-1-0')(router)
}
if (fs.existsSync(require('path').join(__dirname, 'routes', 'organisation-profile-1-2-0.js'))) {
  require('./routes/organisation-profile-1-2-0')(router)
}
if (fs.existsSync(require('path').join(__dirname, 'routes', 'organisation-profile-1-3-0.js'))) {
  require('./routes/organisation-profile-1-3-0')(router)
}
if (fs.existsSync(require('path').join(__dirname, 'routes', 'organisation-profile-1-4-0.js'))) {
  require('./routes/organisation-profile-1-4-0')(router)
}
