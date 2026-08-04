//
// Helper for serving a versioned prototype.
//
// Every prototype in this repo lives in a per-version view folder and is
// served under a matching versioned URL, so that older versions stay
// reachable when a new one is added:
//
//   app/views/<area>/prototype/v1-0-0/start.html
//     -> /<urlPrefix>/v1-0-0/start
//
// Adding a version is a one-line change: create the view folder, then add
// the version string to the `versions` array where this helper is called.
// The last entry in that array is treated as the latest, and the bare
// prefix (/<urlPrefix>) redirects to it.
//
// Each version gets its own sub-router. A prototype's own routes (form
// handling, branching) are mounted on it first; anything they don't handle
// falls through to a catch-all that renders the matching view. So a page
// that just needs to be shown needs no route at all — add the template and
// it is served.
//

const express = require('express')

/**
 * Mount a versioned prototype on the shared router.
 *
 * @param {object} router - the Prototype Kit router
 * @param {object} options
 * @param {string} options.urlPrefix - URL segment, e.g. 'manage-account'
 * @param {string} options.viewRoot - view folder holding the version folders,
 *   e.g. 'Manage Account/prototype'
 * @param {Array<string|object>} options.versions - versions, oldest first. Either
 *   a folder name, or an object describing one:
 *     { id: 'v1-0-0', updated: '2026-08-04', status: 'DESIGN' }
 *   `updated` is an ISO date and `status` is DESIGN, TESTED or DEV. Both are
 *   shown on the version page and are hand-maintained — nothing derives them,
 *   so update them when the version changes.
 * @param {function} [options.routes] - called as (versionRouter, version) for
 *   each version, to add that prototype's own routes
 * @param {string} [options.indexView] - view rendered at /<urlPrefix> to list
 *   the versions. Defaults to <viewRoot>/index.
 */
module.exports = function mountVersionedPrototype (router, { urlPrefix, viewRoot, versions, routes, indexView }) {
  if (!versions || versions.length === 0) {
    throw new Error(`No versions configured for prototype "${urlPrefix}"`)
  }

  // Accept either a bare folder name or a descriptor object.
  const list = versions.map((v) => (typeof v === 'string' ? { id: v } : v))
  const ids = list.map((v) => v.id)
  const latest = list[list.length - 1]
  const outer = express.Router()

  // /manage-account -> the version page, listing every version with its status and
  // a link into it. Newest first, since that is what people usually want.
  outer.get('/', (req, res) => {
    res.render(indexView || `${viewRoot}/index`, {
      prototype: {
        urlPrefix,
        latest,
        versions: [...list].reverse()
      }
    })
  })

  list.forEach(({ id: version }) => {
    const versionRouter = express.Router()

    // Make the version list available to the templates, so a prototype can
    // show which version it is and link to the others.
    versionRouter.use((req, res, next) => {
      res.locals.prototype = { urlPrefix, versions: ids, latest: latest.id, version }
      next()
    })

    // The prototype's own routes go first, so they win over the catch-all.
    if (routes) routes(versionRouter, version)

    // Catch-all: render the matching view in this version folder. A trailing
    // slash, no page, or an explicit .html all mean "index".
    versionRouter.get(/^\/(.*)$/, (req, res, next) => {
      const page = (req.params[0] || '').replace(/\.html$/, '') || 'index'

      // Refuse anything that tries to climb out of the version folder.
      if (page.split('/').includes('..')) return next()

      // Render via the callback so a missing template falls through to the
      // kit's 404 page instead of throwing a 500.
      res.render(`${viewRoot}/${version}/${page}`, (err, html) => {
        if (err) return next()
        res.send(html)
      })
    })

    outer.use(`/${version}`, versionRouter)
  })

  router.use(`/${urlPrefix}`, outer)
}
