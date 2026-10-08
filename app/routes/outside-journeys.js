/**
 * Manage Account - screens outside the main prototype journeys.
 *
 * Screens that don't feature in any of the journeys in ./manage-account, such
 * as the as-is screens from the existing registration service. Each set has
 * its own folder and is not listed on the version page at /manage-account.
 *
 * Views: app/views/Manage Account/prototype/outside-journeys/<set>/
 * URLs:  /manage-account/outside-journeys/<set>/<page>
 *
 * Any view in a set's folder is served without a route. To add a set, create
 * the folder and add its id to SETS below.
 */
const fs = require('fs')
const path = require('path')
const express = require('express')

const VIEW_ROOT = 'Manage Account/prototype/outside-journeys'

const SETS = ['rpd-as-is-1-0-0']

const VIEWS_DIR = path.join(__dirname, '..', 'views', VIEW_ROOT)

// The pages in a set, for its index page: every .html file except the index
// and _-prefixed partials, in numeric filename order (2 before 10). The title comes from the page's
// pageName (or its <title>), so nothing needs maintaining by hand when a page
// is added.
function listPages (set) {
  const dir = path.join(VIEWS_DIR, set)
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.html') && f !== 'index.html' && !f.startsWith('_'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((f) => {
      const src = fs.readFileSync(path.join(dir, f), 'utf8')
      const match = src.match(/set pageName\s*=\s*"([^"]*)"/) || src.match(/<title[^>]*>([^<]*)<\/title>/i)
      const file = f.replace(/\.html$/, '')
      return { file, title: match ? match[1].trim() : file }
    })
}

module.exports = function (router) {
  const outer = express.Router()

  SETS.forEach((set) => {
    outer.get(new RegExp('^/' + set + '(?:/(.*))?$'), (req, res, next) => {
      const page = (req.params[0] || '').replace(/\.html$/, '') || 'index'

      // Refuse anything that tries to climb out of the set folder.
      if (page.split('/').includes('..')) return next()

      // A missing template falls through to the kit's 404 page.
      res.render(`${VIEW_ROOT}/${set}/${page}`, { pages: listPages(set) }, (err, html) => {
        if (err) return next()
        res.send(html)
      })
    })
  })

  router.use('/manage-account/outside-journeys', outer)
}
