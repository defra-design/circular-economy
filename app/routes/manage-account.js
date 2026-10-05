/**
 * Manage Account - ReEx onboarding prototype (three scenarios).
 *
 * "DEFRA ID" below refers to the identity system the service pulls data from,
 * not to this area — the area was renamed to Manage Account.
 * Scenario 1 (/manage-account/<ver>/apply): a new user sets up the organisation and
 *   applies for ReEx, naming the approved person (who may be them, or invited
 *   by email).
 * Scenario 2 (/manage-account/<ver>/confirm): the invited approved person confirms
 *   their role.
 * Scenario 3 (/manage-account/<ver>/wce): an existing user views and updates the
 *   organisation details held in their account.
 * Built with the GOV.UK Prototype Kit + Design System.
 *
 * Views: app/views/Manage Account/prototype/<version>/
 * URLs:  /manage-account/<version>/<page>   (/manage-account redirects to the latest)
 *
 * Versioning is handled by ./versioned-prototype. To start a new version when
 * there are significant changes: copy the view folder (e.g.
 * cp -r prototype/v1-0-0 prototype/v2-0-0), update its internal links to the
 * new version prefix, then add the id to VERSIONS below. The last entry is the
 * latest, and /manage-account redirects to it.
 *
 * Pages that only need rendering do not need a route here — the catch-all in
 * ./versioned-prototype serves any view in the version folder. The routes
 * below exist for form handling and branching.
 */
const mountVersionedPrototype = require('./versioned-prototype')

const VIEW_ROOT = 'Manage Account/prototype'

// Versions, oldest first — the last entry is the latest. `updated` and
// `status` are shown on the version page at /manage-account and are hand-maintained:
// nothing derives them, so change them when the version changes.
// status is one of DESIGN, TESTED or DEV.
const VERSIONS = [
  {
    id: 'v1-0-0',
    updated: '2026-08-04',
    status: 'DESIGN',
    summary: 'Four scenarios: registering for ReEx, the approved-person handoff, updating an organisation record from the account, and the account dashboard for an organisation with more than one service.'
  },
  {
    id: 'v2-0-0',
    updated: '2026-08-26',
    status: 'DESIGN',
    summary: 'In progress. Organisation details split by who masters the data — Companies House details read-only, everything else editable, with a set-up toggle for organisations not on Companies House. Scenarios 1 and 2 are still carried over from v1-0-0.'
  },
  {
    id: 'v2-1-0',
    updated: '2026-09-21',
    status: 'IN PROGRESS',
    summary: 'New iteration copied from v2-0-0 — revised flow and content changes.'
  },
  {
    id: 'v2-2-0',
    updated: '2026-10-05',
    status: 'IN PROGRESS',
    summary: 'Copied from v2-1-0. The GOV.UK One Login and Defra account sign-up steps are suppressed in scenarios 1 and 2 (the pages are kept); scenario 1 goes straight from the start page to the approved person questions, and scenario 2 from the email to confirming the role.'
  }
]

const BASE = VIEW_ROOT + '/'

module.exports = function (router) {
  mountVersionedPrototype(router, {
    urlPrefix: 'manage-account',
    viewRoot: VIEW_ROOT,
    versions: VERSIONS,
    routes: mountVersion
  })
}

// All routes for one version. `router` is that version's sub-router; `VER` is its id.
function mountVersion (router, VER) {
const V = BASE + VER + '/'
// v2-1-0 and every later version: the approved-person-first flow, split names, etc.
const V210_ON = VER === 'v2-1-0' || VER === 'v2-2-0'
const go = (res, path) => res.redirect('/manage-account/' + VER + path)

// ── Scenario chooser (this version's index) ──
router.get('/', (req, res) => res.render(V + 'index'))

// ── Shared account-creation steps, rendered per scenario ──
function account (mount, afterCreate) {
  router.get(mount + '/sign-in', (req, res) => res.render(V + 'shared/sign-in', {
    action: '/manage-account/' + VER + mount + '/sign-in', back: '/manage-account/' + VER + mount + (mount === '/apply' ? '/start' : '/email')
  }))
  router.post(mount + '/sign-in', (req, res) => go(res, mount + '/create-defra-id'))

  router.get(mount + '/create-defra-id', (req, res) => res.render(V + 'shared/create-defra-id', {
    action: '/manage-account/' + VER + mount + '/create-defra-id', back: '/manage-account/' + VER + mount + '/sign-in'
  }))
  router.post(mount + '/create-defra-id', (req, res) => go(res, mount + afterCreate))
}

/* ════════════════ SCENARIO 1 - apply ════════════════ */
// Front end: GOV.UK guidance → One Login (visual, skippable) → Defra account
// (visual, skippable) → then the in-scope service (screen 15 on). v2-1-0 skips
// the guidance page - start's buttons link straight to one-login instead - but
// the page itself is kept, still reachable by URL (see start.html/one-login.html).
// GOV.UK One Login is the only sign-in route, so there is no "how do you want
// to sign in?" chooser.
// Prototype set-up (entry point): asked as soon as the user picks scenario 1,
// so the data-pull choice is known before the journey starts.
router.get('/apply/set-up', (req, res) => res.render(V + 'apply/set-up'))
router.post('/apply/set-up', (req, res) => go(res, '/apply/start'))

router.get('/apply/start', (req, res) => res.render(V + 'apply/start'))
router.get('/apply/one-login', (req, res) => res.render(V + 'apply/one-login'))

// Defra account creation - the out-of-scope screens rebuilt as prototype pages,
// stepped through one at a time (no validation, just a click-through). Each has
// Continue and a secondary "Skip" that jumps past the whole process.
// v2-0-0 inserts `company-number`: the user enters the CRN, and only then does the
// confirm page show what that number resolved to. v1-0-0 went straight from
// "registered with?" to an already-populated confirmation, with nothing entered.
const DEFRA_ACCOUNT_STEPS = VER === 'v1-0-0'
  ? ['account-type', 'what-we-need', 'your-name', 'your-postcode', 'registered-with', 'confirm-company', 'check-answers', 'account-created']
  : ['account-type', 'what-we-need', 'your-name', 'your-postcode', 'registered-with', 'company-number', 'confirm-company', 'check-answers', 'account-created']
// Where the Defra account steps hand over. v1-0-0 asks the ReEx screening
// questions first (charity, activity, site nations); v2-0-0 does not — those are
// service questions, not account ones — so it goes straight to the organisation
// type question, asked (whether via Skip or completing account creation) before
// the organisation's own details are gathered. v2-1-0 moves the approved person
// question set ahead of organisation type as well, so it hands over there instead.
const AFTER_ACCOUNT = VER === 'v1-0-0' ? '/apply/registered-charity' : (V210_ON ? '/apply/approved-person' : '/apply/organisation-type')
const stepNumber = (name) => DEFRA_ACCOUNT_STEPS.indexOf(name) + 1
const stepUrl = (n) => '/manage-account/' + VER + '/apply/manage-account/' + n
// Name → URL, so check-answers can link Change at the step that asked.
const DEFRA_ACCOUNT_STEP_URLS = {}
DEFRA_ACCOUNT_STEPS.forEach((n, i) => { DEFRA_ACCOUNT_STEP_URLS[n] = stepUrl(i + 1) })
// Only a Companies House organisation has a number to enter and a company to
// confirm. Anyone answering charity or neither skips both.
const skipsCompanySteps = (req) => DEFRA_ACCOUNT_STEPS.indexOf('company-number') !== -1 &&
  req.session.data['registered-with'] !== undefined &&
  req.session.data['registered-with'] !== 'companies-house'

router.get('/apply/manage-account', (req, res) => go(res, '/apply/manage-account/1'))
router.get('/apply/manage-account/:step', (req, res) => {
  const total = DEFRA_ACCOUNT_STEPS.length
  let step = parseInt(req.params.step, 10)
  if (isNaN(step) || step < 1) step = 1
  if (step > total) return go(res, AFTER_ACCOUNT)
  const isLast = step === total
  const name = DEFRA_ACCOUNT_STEPS[step - 1]
  // Back has to follow the same branch the user came forward through, or it
  // points at a company step they never saw.
  let back = step === 1 ? '/manage-account/' + VER + '/apply/one-login' : stepUrl(step - 1)
  if (name === 'check-answers' && skipsCompanySteps(req)) back = stepUrl(stepNumber('registered-with'))
  res.render(V + 'apply/defra-account/' + name, {
    step,
    total,
    isLast,
    action: stepUrl(step),
    stepUrls: DEFRA_ACCOUNT_STEP_URLS,
    back,
    nextHref: isLast ? '/manage-account/' + VER + AFTER_ACCOUNT : stepUrl(step + 1),
    skipHref: '/manage-account/' + VER + AFTER_ACCOUNT
  })
})

// The steps POST so that what the user types is stored and reused later in the
// journey — without this the "pull data from DEFRA ID" answers were thrown away
// and every later page fell back to its hard-coded example. v1-0-0's buttons are
// still links, so it never reaches here.
router.post('/apply/manage-account/:step', (req, res) => {
  const d = req.session.data
  const total = DEFRA_ACCOUNT_STEPS.length
  let step = parseInt(req.params.step, 10)
  if (isNaN(step) || step < 1) step = 1
  const name = DEFRA_ACCOUNT_STEPS[step - 1]

  // Simulate the Companies House lookup, the same way /apply/companies-house-number
  // does: the number the user gave resolves to a name and registered address.
  if (name === 'company-number') {
    d['org-name'] = 'Direct Producer Ltd'
    d['org-address'] = '123 Business Park\nUnit 4A\nReading\nBerkshire\nRG1 1AA'
  }
  if (name === 'registered-with' && skipsCompanySteps(req)) return go(res, '/apply/manage-account/' + stepNumber('check-answers'))
  if (step >= total) return go(res, AFTER_ACCOUNT)
  go(res, '/apply/manage-account/' + (step + 1))
})

// In-scope service: the ReEx registration questions (screen map 15 on).
// Several steps branch, so routing is explicit. GET renders, POST decides.
const view = (name) => (req, res) => res.render(V + 'apply/' + name, {
  accountDoneHref: stepUrl(DEFRA_ACCOUNT_STEPS.length),
  orgTypeLabel: ORGANISATION_TYPES[req.session.data['orgType']]
})
const linear = (name, to) => { router.get('/apply/' + name, view(name)); router.post('/apply/' + name, (req, res) => go(res, '/apply/' + to)) }

// ── ReEx screening questions - v1-0-0 only ──
// Registered charity, reprocessor-or-exporter and reprocessing-site nations are
// questions the ReEx service asks, not things the W&CE account holds. v2-0-0 drops
// them (and their dead-ends) so the account journey captures only shared data.
// Charity status is already asked once, on the Defra account steps.
if (VER === 'v1-0-0') {
  // Kick-out (dead-end) pages
  router.get('/apply/charity-kickout', view('charity-kickout'))
  router.get('/apply/not-reex-kickout', view('not-reex-kickout'))

  // 1. Registered charity? - first screen. Yes = exempt (kick out).
  router.get('/apply/registered-charity', view('registered-charity'))
  router.post('/apply/registered-charity', (req, res) => {
    go(res, req.session.data['registered-charity'] === 'yes' ? '/apply/charity-kickout' : '/apply/activity')
  })
}

// The data-pull choice was made on the set-up screen.
// Pulled: organisation and personal details are confirmed on their own pages (read-only).
// Not pulled: ask the Companies House question and enter details.
const pulled = (req) => req.session.data['defra-data'] === 'yes'
const orgGate = (req, res) => go(res, pulled(req) ? '/apply/organisation-details' : '/apply/companies-house')
// After organisation details are confirmed/entered: on to the partnership
// question (v1-0-0). v2-0-0 asks organisation type (and, for a partnership, the
// partners) straight after the Defra account steps instead, so by the time the
// organisation's own details are gathered here that's already answered - go
// straight on to the approved person questions. v2-1-0 asks the approved person
// questions even earlier (before organisation type), so by this point they're
// already answered too - go straight to check-answers.
const afterOrg = (req, res) => go(res, VER === 'v1-0-0' ? '/apply/partnership' : (V210_ON ? '/apply/check-answers' : '/apply/approved-person'))
// After partnership: on to the approved person questions (v1-0-0). v2-0-0
// still needs the organisation's own details, so it skips the org gate
// entirely for both partnership types - neither is asked the pulled/not-pulled
// question. An LLP is always on Companies House, so it goes straight to the CH
// number question; a plain partnership is not, so it goes straight to the UK
// main address question instead (the one Companies House "No" would have led
// to anyway).
const afterPartnership = (req, res) => {
  if (VER === 'v1-0-0') return go(res, '/apply/approved-person')
  const orgType = req.session.data['orgType']
  if (orgType === 'orgTypeLLP') return go(res, '/apply/companies-house-number')
  if (orgType === 'orgTypePartnership') return go(res, '/apply/uk-main-address')
  go(res, '/apply/org-gate')
}

// v1-0-0 only now - every v2-0-0 organisation-type answer bypasses the gate
// (see the organisation-type and afterPartnership routes), reached here after
// the reprocessing-site questions instead.
router.get('/apply/org-gate', orgGate)

if (VER === 'v1-0-0') {
  // 2. Reprocessing or exporting? "neither" = kick out. Export-only skips site nations.
  router.get('/apply/activity', view('activity'))
  router.post('/apply/activity', (req, res) => {
    const a = req.session.data['activity']
    if (a === 'neither') return go(res, '/apply/not-reex-kickout')
    if (a === 'exporter') return orgGate(req, res) // export-only: no reprocessing sites
    go(res, '/apply/site-nations')
  })

  // 3. Nations with reprocessing sites (reprocessor / both) → org gate
  router.get('/apply/site-nations', view('site-nations'))
  router.post('/apply/site-nations', orgGate)
}

// 4. Registered with Companies House? (only asked when no data pulled)
//    Yes → enter the CH number; No → UK main address.
router.get('/apply/companies-house', view('companies-house'))
router.post('/apply/companies-house', (req, res) => {
  go(res, req.session.data['companies-house'] === 'yes' ? '/apply/companies-house-number' : '/apply/uk-main-address')
})

// 5. Companies House number - enter it, then we "look up" the organisation. The
//    lookup is simulated: name and registered address are populated so the next
//    screen confirms them read-only, the same as when data is pulled from DEFRA ID.
router.get('/apply/companies-house-number', view('companies-house-number'))
router.post('/apply/companies-house-number', (req, res) => {
  const d = req.session.data
  d['org-name'] = 'Direct Producer Ltd'
  d['org-address'] = '123 Business Park\nUnit 4A\nReading\nBerkshire\nRG1 1AA'
  // An overseas company's UK registration doesn't carry a UK main address the
  // way a domestic one does, so that question still follows the CH lookup.
  if (d['orgType'] === 'orgTypeOverseas') return go(res, '/apply/uk-main-address')
  go(res, '/apply/organisation-details')
})

// "One of these is wrong" on a confirm page pauses the application and sends them to DEFRA ID.
router.get('/apply/details-wrong', view('details-wrong'))

// 6. Organisation details - a confirm screen either way: pulled from DEFRA ID, or
//    looked up from Companies House. Only trading name is entered here.
router.get('/apply/organisation-details', view('organisation-details'))
router.post('/apply/organisation-details', afterOrg)

// UK main address? Yes → UK company details; No → non-UK company details
router.get('/apply/uk-main-address', view('uk-main-address'))
router.post('/apply/uk-main-address', (req, res) => {
  go(res, req.session.data['uk-main-address'] === 'yes' ? '/apply/uk-address' : '/apply/non-uk-address')
})
router.get('/apply/uk-address', view('uk-address'))
router.post('/apply/uk-address', afterOrg)
router.get('/apply/non-uk-address', view('non-uk-address'))
router.post('/apply/non-uk-address', afterOrg)

// 7. Organisation type (v2-0-0 only) - asked straight after the Defra account
//    steps (Skip or completing to account-created), before the organisation's
//    own details are gathered. The answer already covers whether the
//    organisation is a partnership, so the separate partnership question is
//    skipped either way: "Partnership" and "Limited liability partnership" both
//    go to adding partners first (an LLP's members are its partners). The
//    partnership page itself is left in place (reachable from Change on
//    check-answers) rather than removed.
//    A UK limited company is always on Companies House, so that answer goes
//    straight to the CH number question rather than through the org gate's
//    pulled/not-pulled check (or the CH yes/no question - it's already known).
//    An overseas company with a UK branch is also on Companies House (as an
//    overseas company registration), so it goes straight to the CH number
//    question too, then on to the UK main address question the CH "No" answer
//    would otherwise have led to. A partnership or LLP first collects partners;
//    an LLP is on Companies House like the other two, so it then goes straight
//    to the CH number question as well (see afterPartnership). Every remaining
//    type - a plain partnership, sole trader, charity or other - is never on
//    Companies House as itself, so all of them go straight to the UK main
//    address question instead, bypassing the org gate's pulled/not-pulled check
//    and the CH yes/no question the same way.
if (VER !== 'v1-0-0') {
  router.get('/apply/organisation-type', view('organisation-type'))
  router.post('/apply/organisation-type', (req, res) => {
    const orgType = req.session.data['orgType']
    if (orgType === 'orgTypePartnership' || orgType === 'orgTypeLLP') {
      req.session.data['partnership'] = 'yes'
      return go(res, '/apply/partners')
    }
    req.session.data['partnership'] = 'no'
    if (orgType === 'orgTypeUKLtdCompaniesHouse' || orgType === 'orgTypeOverseas') {
      return go(res, '/apply/companies-house-number')
    }
    go(res, '/apply/uk-main-address')
  })
}

// 7a. Partnership? Yes → add partners (add-another pattern), No → next
const PARTNER_TYPES = { company: 'Company partner', individual: 'Individual partner' }
const getPartners = (req) => Array.isArray(req.session.data.partners) ? req.session.data.partners : []

router.get('/apply/partnership', view('partnership'))
router.post('/apply/partnership', (req, res) => {
  if (req.session.data['partnership'] === 'yes') return go(res, '/apply/partners')
  afterPartnership(req, res)
})

// Add a partner (name + type). Blank single-entry fields so each add starts clean.
router.get('/apply/partners', (req, res) => res.render(V + 'apply/partners', { partnerNumber: getPartners(req).length + 1 }))
router.post('/apply/partners', (req, res) => {
  const d = req.session.data
  d.partners = getPartners(req)
  const name = (d['partner-name'] || '').trim()
  const type = d['partner-type']
  const idx = d['edit-index']
  if (name) {
    if (idx !== undefined && idx !== '' && d.partners[idx]) d.partners[parseInt(idx, 10)] = { name: name, type: type }
    else d.partners.push({ name: name, type: type })
  }
  d['partner-name'] = ''; d['partner-type'] = ''; d['edit-index'] = ''
  go(res, '/apply/partners-list')
})

// Change an existing partner - reuse the add form, pre-filled.
router.get('/apply/partners/:i/edit', (req, res) => {
  const i = parseInt(req.params.i, 10)
  const p = getPartners(req)[i]
  if (!p) return go(res, '/apply/partners-list')
  res.render(V + 'apply/partners', { partnerNumber: i + 1, editIndex: i, editName: p.name, editType: p.type })
})

// Remove a partner.
router.get('/apply/partners/:i/remove', (req, res) => {
  const d = req.session.data
  const i = parseInt(req.params.i, 10)
  if (Array.isArray(d.partners) && d.partners[i]) d.partners.splice(i, 1)
  go(res, '/apply/partners-list')
})

// View the partners added so far, then ask whether to add another.
router.get('/apply/partners-list', (req, res) => {
  const d = req.session.data
  const partners = getPartners(req)
  if (partners.length === 0) return go(res, '/apply/partners')
  d['add-another-partner'] = '' // reset the radio on each visit
  const rows = partners.map((p, i) => ({
    key: { text: p.name },
    value: { text: PARTNER_TYPES[p.type] || 'Partner' },
    actions: { items: [
      { href: '/manage-account/' + VER + '/apply/partners/' + i + '/edit', text: 'Change', visuallyHiddenText: p.name },
      { href: '/manage-account/' + VER + '/apply/partners/' + i + '/remove', text: 'Remove', visuallyHiddenText: p.name }
    ] }
  }))
  res.render(V + 'apply/partners-list', { rows: rows, count: partners.length })
})
router.post('/apply/partners-list', (req, res) => {
  if (req.session.data['add-another-partner'] === 'yes') return go(res, '/apply/partners')
  afterPartnership(req, res)
})

// 8. Approved person - asked before contact details, so that if the applicant
//    is the approved person their name/email/telephone can be reused as the
//    contact for this registration (no need to ask twice). v1-0-0 and v2-0-0
//    ask this after organisation type/details (see afterOrg); v2-1-0 asks it
//    straight after the Defra account steps instead (see AFTER_ACCOUNT), before
//    organisation type - it then hands on to organisation type rather than
//    check-answers/contact-details.
router.get('/apply/approved-person', (req, res) => res.render(V + 'apply/approved-person'))
router.post('/apply/approved-person', (req, res) => {
  go(res, req.session.data['approved-person-is-you'] === 'yes' ? '/apply/approved-person-confirm' : '/apply/know-approved-person')
})

// Applicant is the approved person: this is their "Your details" page - name,
// email, telephone (or held from DEFRA ID), plus role and job title. The separate
// contact-details step is skipped, since these details are the contact.
router.get('/apply/approved-person-confirm', (req, res) => res.render(V + 'apply/approved-person-confirm'))
router.post('/apply/approved-person-confirm', (req, res) => go(res, V210_ON ? '/apply/organisation-type' : '/apply/check-answers'))

router.get('/apply/know-approved-person', (req, res) => res.render(V + 'apply/know-approved-person'))
router.post('/apply/know-approved-person', (req, res) => {
  go(res, req.session.data['know-approved-person'] === 'yes' ? '/apply/approved-person-details' : '/apply/approved-person-unknown')
})

router.get('/apply/approved-person-details', (req, res) => res.render(V + 'apply/approved-person-details'))
router.post('/apply/approved-person-details', (req, res) => go(res, '/apply/contact-details'))

router.get('/apply/approved-person-unknown', (req, res) => res.render(V + 'apply/approved-person-unknown'))

// 9. Contact for this registration. If the applicant is the approved person we
//    reuse the details they just gave (or the pulled details); otherwise we ask.
//    v2-1-0 still asks this straight after approved-person-details, but hands on
//    to organisation type rather than check-answers.
router.get('/apply/contact-details', (req, res) => res.render(V + 'apply/contact-details'))
router.post('/apply/contact-details', (req, res) => go(res, V210_ON ? '/apply/organisation-type' : '/apply/check-answers'))

// Check your answers - build display rows from session data
function row (key, value, page) {
  return {
    key: { text: key },
    value: { html: value || 'Not provided' },
    actions: { items: [{ href: '/manage-account/' + VER + '/apply/' + page, text: 'Change', visuallyHiddenText: key }] }
  }
}
// A held value from DEFRA ID: shown, but not changeable here (no change link).
function held (key, value) {
  return { key: { text: key }, value: { html: value || 'Not provided' } }
}
const ORG_TYPES = { 'limited-company': 'Limited company', partnership: 'Partnership', 'sole-trader': 'Sole trader', charity: 'Charity', 'non-uk': 'Non-UK organisation' }
// Labels for the organisation-type radios (v2-0-0's org-type gate) - keys match
// the values on that page exactly.
const ORGANISATION_TYPES = {
  orgTypeUKLtdCompaniesHouse: 'UK limited company',
  orgTypeSoleTraderIndividual: 'Sole trader or individual',
  orgTypePartnership: 'Partnership',
  orgTypeLLP: 'Limited liability partnership',
  orgTypeCharity: 'Charity',
  orgTypeOverseas: 'Overseas company',
  orgTypeOther: 'Other'
}
const REGULATORS = { ea: 'Environment Agency (England)', niea: 'Northern Ireland Environment Agency', sepa: 'Scottish Environment Protection Agency', nrw: 'Natural Resources Wales' }
const ACTIVITIES = { reprocessor: 'Reprocess packaging waste', exporter: 'Export packaging waste', both: 'Both reprocess and export' }
const NATIONS = { england: 'England', scotland: 'Scotland', wales: 'Wales', 'northern-ireland': 'Northern Ireland' }
const yes = (x) => x === 'yes' ? 'Yes' : (x === 'no' ? 'No' : '')
const arr = (x) => Array.isArray(x) ? x : (x ? [x] : [])

router.get('/apply/check-answers', (req, res) => {
  const d = req.session.data
  const isAp = d['approved-person-is-you'] === 'yes'
  const pulled = d['defra-data'] === 'yes'
  // v2-1-0 splits "Full name" into First name / Last name on approved-person-confirm,
  // contact-details and approved-person-details (v1-0-0/v2-0-0 keep the single
  // contact-name/ap-name field - they're released versions, not edited in place).
  // Combine first+last back into one value here so check-answers still shows a single
  // "Name" line, the same as the single-field versions.
  const fullName = (first, last) => (first || last) ? [first, last].filter(Boolean).join(' ') : ''
  const contactName = V210_ON ? fullName(d['contact-first-name'], d['contact-last-name']) : d['contact-name']
  const apName = V210_ON ? fullName(d['ap-first-name'], d['ap-last-name']) : d['ap-name']

  // The applicant's own name/telephone: from DEFRA ID when pulled, otherwise from
  // what they typed (as the approved person, or on the contact details form).
  const you = pulled
    ? [(d['user-first-name'] || 'Jim'), (d['user-last-name'] || 'Wilson')].join(' ')
    : (contactName || 'Jim Wilson')

  // v2-1-0 bypasses the old Companies House yes/no question entirely - organisation-type
  // decides instead (see that route) - so d['companies-house'] is never set there and
  // can't be used to tell a Companies House lookup from a manually entered address.
  // Whether uk-main-address was ever asked is reliable instead: both versions only ask
  // it when the organisation isn't on Companies House. v1-0-0 and v2-0-0 keep the
  // original check - they're released versions, not edited in place.
  const onCHLookup = V210_ON ? d['uk-main-address'] === undefined : d['companies-house'] === 'yes'
  const orgEntryPage = V210_ON
    ? (d['uk-main-address'] !== undefined ? (d['uk-main-address'] === 'no' ? 'non-uk-address' : 'uk-address') : 'organisation-details')
    : (d['companies-house'] === 'no' ? (d['uk-main-address'] === 'no' ? 'non-uk-address' : 'uk-address') : 'organisation-details')
  // Address may be a single textarea (Companies House path) or separate fields (UK / non-UK)
  const address = [d['org-address'], d['address-line-1'], d['address-line-2'], d['town'], d['county'], d['country'], d['state'], d['postcode']]
    .filter(Boolean).join('<br>')

  // Registration - the ReEx screening questions. v2-0-0 does not ask them here, so
  // the section is empty and the template drops the heading with it.
  const registration = []
  if (VER === 'v1-0-0') {
    registration.push(
      row('Registered charity', yes(d['registered-charity']), 'registered-charity'),
      row('Activity', ACTIVITIES[d['activity']], 'activity')
    )
    if (d['activity'] !== 'exporter') { // reprocessing sites only apply when reprocessing
      registration.push(row('Reprocessing site nations', arr(d['site-nations']).map(n => NATIONS[n]).join('<br>'), 'site-nations'))
    }
  }

  // Organisation - values from DEFRA ID (pulled) or looked up from Companies House
  // are held (no change link); only manually-entered UK / non-UK details are editable.
  let organisation
  if (pulled) {
    // From the Defra account steps the user just walked through. Hard-coding these
    // meant the pulled journey ignored everything they had entered.
    organisation = [
      held('Organisation name', d['org-name'] || 'Direct Producer Ltd'),
      held('Companies House number', d['org-crn'] || '12345678'),
      held('Registered address', (d['org-address'] || '123 Business Park\nUnit 4A\nReading\nBerkshire\nRG1 1AA').replace(/\n/g, '<br>'))
    ]
  } else if (onCHLookup) {
    // Looked up from Companies House - held, the same as pulled
    organisation = [
      held('Organisation name', d['org-name'] || 'Direct Producer Ltd'),
      held('Companies House number', d['org-crn'] || '12345678'),
      held('Registered address', (d['org-address'] || '123 Business Park\nUnit 4A\nReading\nBerkshire\nRG1 1AA').replace(/\n/g, '<br>'))
    ]
  } else {
    // Manually entered (non-Companies-House organisation)
    organisation = [
      row('Organisation name', d['org-name'], orgEntryPage),
      row(d['uk-main-address'] === 'no' ? 'Address' : 'Registered address', address, orgEntryPage)
    ]
  }
  // Trading name is an additional field - always changeable, shown before partnership.
  // It lives on the confirm page (organisation-details) for pulled and CH-lookup, or
  // on the UK / non-UK address form when the org is not on Companies House.
  organisation.push(row('Trading name', d['trading-name'], (pulled || onCHLookup) ? 'organisation-details' : orgEntryPage))
  // Organisation type (moved into Organisation): always the answer given on
  // organisation-type - it's asked regardless of what the Defra ID pages knew.
  organisation.push(row('Organisation type', ORGANISATION_TYPES[d['orgType']], 'organisation-type'))
  // Partners - the added partners, shown only when "Partnership" or "Limited
  // liability partnership" was chosen - both collect partners the same way.
  if ((d['orgType'] === 'orgTypePartnership' || d['orgType'] === 'orgTypeLLP') && Array.isArray(d.partners) && d.partners.length) {
    organisation.push(row('Partners', d.partners.map(p => p.name).join('<br>'), 'partners-list'))
  }

  // Approved person + Your details.
  let contact, approvedPerson
  if (isAp) {
    // The applicant is the approved person: a single "Yes" line, then their
    // details captured on approved-person-confirm - Name, Email, Telephone,
    // Role, in that order.
    approvedPerson = [row('Are you an approved person?', 'Yes', 'approved-person')]
    const nameRow = pulled ? held('Name', you) : row('Name', contactName, 'approved-person-confirm')
    const emailRow = pulled ? held('Email', d['one-login-email'] || 'jim.wilson@gmail.com') : row('Email', d['contact-email'], 'approved-person-confirm')
    const phoneRow = pulled ? held('Telephone', d['user-telephone'] || '01189 000 000') : row('Telephone', d['contact-telephone'], 'approved-person-confirm')
    // Job title is no longer asked on approved-person-confirm (pulled or not).
    contact = [
      nameRow,
      emailRow,
      phoneRow,
      row('Role', d['approved-person-role'], 'approved-person-confirm')
    ]
  } else {
    // Someone else is the approved person: capture them, then the applicant's
    // own contact details (pulled = held + job title; otherwise entered).
    approvedPerson = [
      row('Name', apName, 'approved-person-details'),
      row('Email', d['ap-email'], 'approved-person-details'),
      row('Role', d['ap-role'], 'approved-person-details'),
      { key: { text: 'Status' }, value: { html: 'We will email them to confirm their role' } }
    ]
    contact = pulled
      ? [
          held('Name', you),
          held('Email', d['one-login-email'] || 'jim.wilson@gmail.com'),
          held('Telephone', d['user-telephone'] || '01189 000 000'),
          row('Job title', d['job-title'], 'contact-details')
        ]
      : [
          row('Name', contactName || you, 'contact-details'),
          row('Job title', d['job-title'], 'contact-details'),
          row('Email', d['contact-email'], 'contact-details'),
          row('Telephone', d['contact-telephone'], 'contact-details')
        ]
  }

  // v1-0-0/v2-0-0 reach check-answers straight from the approved person
  // questions, so Back returns to approved-person-confirm or contact-details.
  // v2-1-0 asks those earlier and reaches check-answers from organisation
  // details instead, so Back follows the same organisation-details/uk-address/
  // non-uk-address branch as orgEntryPage above.
  const checkAnswersBack = V210_ON
    ? '/manage-account/' + VER + '/apply/' + orgEntryPage
    : (isAp ? '/manage-account/' + VER + '/apply/approved-person-confirm' : '/manage-account/' + VER + '/apply/contact-details')

  res.render(V + 'apply/check-answers', {
    registration, organisation, contact, approvedPerson, pulled,
    backLink: checkAnswersBack
  })
})
router.post('/apply/check-answers', (req, res) => {
  req.session.data['reex-application-submitted'] = true
  go(res, '/apply/confirmation')
})
router.get('/apply/confirmation', (req, res) => res.render(V + 'apply/confirmation', {
  invited: req.session.data['approved-person-is-you'] === 'no'
}))

/* ════════════════ SCENARIO 2 - confirm ════════════════ */
router.get('/confirm/email', (req, res) => res.render(V + 'confirm/invite-email'))
account('/confirm', '/add-service')
router.get('/confirm/add-service', (req, res) => res.render(V + 'confirm/add-service'))
router.get('/confirm/confirm-role', (req, res) => res.render(V + 'confirm/confirm-role'))
router.post('/confirm/confirm-role', (req, res) => go(res, '/confirm/check-answers'))
router.get('/confirm/check-answers', (req, res) => res.render(V + 'confirm/check-answers'))
router.post('/confirm/check-answers', (req, res) => go(res, '/confirm/confirmation-approved'))
router.get('/confirm/confirmation-approved', (req, res) => res.render(V + 'confirm/confirmation-approved'))

/* ════════════════ SCENARIOS 3 & 4 - the W&CE account record ════════════════ */
// A user already registered for a service opens their Waste and Circular Economy
// account to view/update the organisation details held centrally - Company details,
// Approved person and Your details, none of it ReEx-specific.
// Config-driven so the section summary and per-field edit pages are generic.
//
// The two versions differ in how the organisation is split:
//
// v1-0-0 - one editable "Company details" section holding everything.
//
// v2-0-0 - split by who masters the data. Companies House is the source of truth
//   for a registered company's legal identity, so those fields are read-only here
//   and the user is sent to Companies House to change them. Trading name and home
//   nation are not Companies House data, so the account owns them and they stay
//   editable. An organisation that is not on Companies House has no master to defer
//   to, so the same fields become editable in the service - chosen on the wce
//   set-up screen and held in `wce-companies-house`.
const AP_FIELDS = [
  { key: 'wce-ap-name', label: 'Name', default: 'Jim Wilson' },
  { key: 'wce-ap-email', label: 'Email', default: 'jim.wilson@gmail.com' },
  { key: 'wce-ap-role', label: 'Role in the organisation', default: 'Director' },
  { key: 'wce-ap-phone', label: 'Telephone', default: '01189 000 000' }
]
const YOU_FIELDS = [
  { key: 'wce-you-name', label: 'Name', default: 'Jim Wilson' },
  { key: 'wce-you-email', label: 'Email', default: 'jim.wilson@gmail.com' },
  { key: 'wce-you-phone', label: 'Telephone', default: '01189 000 000' }
]

// v1-0-0 - kept exactly as released. Don't fold this into the v2 config; the field
// order differs and a released version is not edited in place.
const WCE_SECTIONS_V1 = {
  company: {
    title: 'Company details',
    fields: [
      { key: 'wce-org-name', label: 'Organisation name', default: 'Direct Producer Ltd' },
      { key: 'wce-crn', label: 'Companies House number', default: '12345678' },
      { key: 'wce-trading', label: 'Trading name', default: 'Not provided' },
      { key: 'wce-type', label: 'Organisation type', default: 'Private limited company', type: 'select', options: ['Private limited company', 'Public limited company', 'Limited liability partnership', 'Partnership', 'Sole trader'] },
      { key: 'wce-nation', label: 'Home nation', default: 'England', type: 'select', options: ['England', 'Scotland', 'Wales', 'Northern Ireland'] },
      { key: 'wce-address', label: 'Registered address', default: '123 Business Park\nUnit 4A\nReading\nBerkshire\nRG1 1AA', type: 'textarea' }
    ]
  },
  'approved-person': { title: 'Approved person', fields: AP_FIELDS },
  'your-details': { title: 'Your details', fields: YOU_FIELDS }
}

// v2-0-0 - the organisation's legal identity, as Companies House holds it.
const CH_FIELDS = [
  { key: 'wce-org-name', label: 'Organisation name', default: 'Direct Producer Ltd' },
  { key: 'wce-crn', label: 'Companies House number', default: '12345678' },
  { key: 'wce-type', label: 'Organisation type', default: 'Private limited company', type: 'select', options: ['Private limited company', 'Public limited company', 'Limited liability partnership', 'Partnership', 'Sole trader'] },
  { key: 'wce-address', label: 'Registered address', default: '123 Business Park\nUnit 4A\nReading\nBerkshire\nRG1 1AA', type: 'textarea' }
]
// Companies House does not hold these, so the account owns them either way.
const ACCOUNT_ORG_FIELDS = [
  { key: 'wce-trading', label: 'Trading name', default: 'Not provided' },
  { key: 'wce-nation', label: 'Home nation', default: 'England', type: 'select', options: ['England', 'Scotland', 'Wales', 'Northern Ireland'] }
]
const CH_GUIDANCE = 'To update the information in this section, go to ' +
  '<a class="govuk-link" href="https://find-and-update.company-information.service.gov.uk/" target="_blank" rel="noreferrer noopener">your Companies House account (opens in new tab)</a>.'

function wceSectionsV2 (onCompaniesHouse) {
  return {
    company: onCompaniesHouse
      // Read-only: no Change link, and the section pages refuse to open.
      ? { title: 'Company details', readOnly: true, guidanceHtml: CH_GUIDANCE, fields: CH_FIELDS }
      // Not on Companies House: no registration number to show, and nothing to
      // defer to, so the account holds these and they can be changed here.
      : {
          title: 'Company details',
          fields: CH_FIELDS
            .filter((f) => f.key !== 'wce-crn')
            .map((f) => (f.key === 'wce-address' ? Object.assign({}, f, { label: 'Address' }) : f))
        },
    other: { title: 'Other organisation details', fields: ACCOUNT_ORG_FIELDS },
    'approved-person': { title: 'Approved person', fields: AP_FIELDS },
    'your-details': { title: 'Your details', fields: YOU_FIELDS }
  }
}

// Default to being on Companies House - most organisations are.
const onCompaniesHouse = (req) => req.session.data['wce-companies-house'] !== 'no'
const wceSections = (req) => (VER === 'v1-0-0' ? WCE_SECTIONS_V1 : wceSectionsV2(onCompaniesHouse(req)))
const wceVal = (d, f) => (d[f.key] !== undefined && d[f.key] !== '') ? d[f.key] : f.default
const nl2br = (s) => String(s).replace(/\n/g, '<br>')

// Prototype control for scenarios 3 and 4 (v2-0-0 on): is this organisation on
// Companies House? It decides whether the company details are read-only here or
// editable. Not mounted for v1-0-0, which has no such screen and no such split.
// v2-1-0 adds a fifth destination, your-account - the "Your Defra account" hub
// exploration (see wce/your-account.html) - kept out of v1-0-0/v2-0-0's array
// since they have no such page and it's not linked from their index.html.
const WCE_NEXT = V210_ON ? ['dashboard', 'organisation-details', 'your-account'] : ['dashboard', 'organisation-details']
const wceNext = (v) => (WCE_NEXT.indexOf(v) !== -1 ? v : 'dashboard')
if (VER !== 'v1-0-0') {
  router.get('/wce/set-up', (req, res) => res.render(V + 'wce/set-up', { next: wceNext(req.query.next) }))
  router.post('/wce/set-up', (req, res) => {
    // Remembered so organisation-details knows whether it was reached via the
    // dashboard (scenario 4, Back should return there) or directly (scenario 3,
    // single-service org - there is no dashboard to go back to).
    req.session.data['wce-has-dashboard'] = wceNext(req.body.next) === 'dashboard'
    // v2-1-0 only: same idea, but tracking which of the three home pages was
    // used, so organisation-details can also send Back to your-account.
    if (V210_ON) req.session.data['wce-home'] = wceNext(req.body.next)
    go(res, '/wce/' + wceNext(req.body.next))
  })
}

// Top level: the account record, one summary card per section (Change → section).
// A read-only section shows no Change link and carries its own guidance instead.
router.get('/wce/organisation-details', (req, res) => {
  const d = req.session.data
  const SECTIONS = wceSections(req)
  const sections = Object.keys(SECTIONS).map((id) => ({
    id,
    title: SECTIONS[id].title,
    readOnly: !!SECTIONS[id].readOnly,
    guidanceHtml: SECTIONS[id].guidanceHtml,
    changeHref: '/manage-account/' + VER + '/wce/section/' + id,
    rows: SECTIONS[id].fields.map((f) => ({ key: { text: f.label }, value: { html: nl2br(wceVal(d, f)) } }))
  }))
  const updated = d['wce-updated']
  d['wce-updated'] = '' // clear the success banner after showing it once
  res.render(V + 'wce/organisation-details', {
    sections,
    updated,
    onCompaniesHouse: onCompaniesHouse(req),
    backToDashboard: !!d['wce-has-dashboard'],
    // v2-1-0 only: reached via the your-account hub rather than the dashboard.
    backToYourAccount: V210_ON && d['wce-home'] === 'your-account'
  })
})

// Second level: a check-your-answers for one section, each row Change → edit.
// A read-only section has no edit pages, so typing the URL bounces back.
router.get('/wce/section/:section', (req, res) => {
  const s = wceSections(req)[req.params.section]
  if (!s || s.readOnly) return go(res, '/wce/organisation-details')
  const d = req.session.data
  const rows = s.fields.map((f) => ({
    key: { text: f.label },
    value: { html: nl2br(wceVal(d, f)) },
    actions: { items: [{ href: '/manage-account/' + VER + '/wce/section/' + req.params.section + '/edit/' + f.key, text: 'Change', visuallyHiddenText: f.label.toLowerCase() }] }
  }))
  res.render(V + 'wce/section', { section: req.params.section, title: s.title, rows })
})
// Submit the section: return to the record with a success banner.
router.post('/wce/section/:section', (req, res) => {
  const s = wceSections(req)[req.params.section]
  req.session.data['wce-updated'] = (s && !s.readOnly) ? s.title : ''
  go(res, '/wce/organisation-details')
})

// Third level: edit a single field, then return to the section summary.
router.get('/wce/section/:section/edit/:field', (req, res) => {
  const s = wceSections(req)[req.params.section]
  if (!s || s.readOnly) return go(res, '/wce/organisation-details')
  const f = s.fields.find((x) => x.key === req.params.field)
  if (!f) return go(res, '/wce/section/' + req.params.section)
  const cur = wceVal(req.session.data, f)
  const selectItems = f.type === 'select' ? f.options.map((o) => ({ value: o, text: o, selected: o === cur })) : null
  res.render(V + 'wce/edit-field', { section: req.params.section, sectionTitle: s.title, field: f, value: cur, selectItems })
})
// The posted input is named after the field key, so the kit persists it for us.
router.post('/wce/section/:section/edit/:field', (req, res) => go(res, '/wce/section/' + req.params.section))

} // end mountVersion
