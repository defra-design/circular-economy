//
// Clear data — reset the prototype session.
//
// The kit ships its own /manage-prototype/clear-data, but that whole area is
// dev-only: on the deployed prototype it renders "to manage this prototype it
// needs to run locally", so the footer link was a dead end that also dragged the
// user through the password gate to get there. Research needs a working reset
// between participants, so this is ours and behaves the same in both modes.
// See the footer in app/views/layouts/main.html.
//

module.exports = function (router) {
  // Only ever return the user to a path on this site. A full URL (e.g. the
  // Referer header) is reduced to its path, so this cannot become an open
  // redirect even if something off-site sends the user here.
  const safeReturn = (url) => {
    if (typeof url !== 'string' || url === '') return '/'
    try {
      const parsed = new URL(url, 'http://prototype.local')
      const path = parsed.pathname + parsed.search
      return path.startsWith('//') ? '/' : path
    } catch (e) {
      return '/'
    }
  }

  // Confirm first — an accidental click mid-session would lose a participant's
  // answers, which is why the kit's own version asks too.
  router.get('/clear-data', (req, res) => {
    res.render('clear-data', { returnURL: safeReturn(req.query.returnURL || req.get('Referer')) })
  })

  router.post('/clear-data', (req, res) => {
    // The kit re-applies app/data/session-data-defaults.js on the next request,
    // so emptying this resets to defaults rather than to nothing. The session
    // itself is left alone, so the user stays past the password gate.
    req.session.data = {}
    res.render('clear-data-success', { returnURL: safeReturn(req.body.returnURL) })
  })
}
