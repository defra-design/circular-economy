/**
 * Manage Account - an account management portal for a limited company
 * registered at Companies House.
 *
 * The account is treated as a small portal with its own sections, shaped by the opportunities
 * on the enrolment board:
 *   - any role can create an account, so people have different roles on it
 *   - more than one approved person, picked from Companies House officers
 *   - delegates, who act for an approved person
 *   - Companies House details that can lag behind a change made there
 *   - the compliance scheme, and the reporting year it applies to
 *
 * Sections: Overview, People, Organisation, Compliance scheme, Requests, and
 * Your details.
 *
 * States (session data manageState), switched from the prototype controls:
 *   approved-person-enrolled  the approved person completed enrolment themselves; the regulator is checking
 *   approved-person-approved  as above, and the regulator approved the registration
 *   awaiting-approved-person  submitted; the approved person has not confirmed
 *   awaiting-regulator        the approved person confirmed; the regulator is checking
 *   approved                  the regulator approved the registration
 *
 * Views: app/views/Manage Account/prototype/create-and-manage-account-1-0-0/manage-account/
 * URLs:  /manage-account/create-and-manage-account-1-0-0/manage-account/<page>
 *
 * Any view in the folder is served without a route. The routes below exist for
 * the state switch, forms and branching. All names and details are made up.
 */
const PROTOTYPE = 'create-and-manage-account-1-0-0'
const base = '/manage-account/' + PROTOTYPE + '/manage-account/'
const VIEW_ROOT = 'Manage Account/prototype/' + PROTOTYPE + '/manage-account'

// Bump this whenever the example data changes, so a browser session holding the
// old data reseeds itself rather than showing stale people and details.
const SEED_VERSION = 8

const STATES = [
  { id: 'approved-person-enrolled', label: 'Approved person completed enrolment', description: 'The approved person completed enrolment themselves, so there is nobody to wait for. The regulator is checking the registration.' },
  { id: 'approved-person-approved', label: 'Approved person completed enrolment, regulator approved', description: 'The approved person completed enrolment themselves and the regulator has approved the registration. They are the only person on the account.' },
  { id: 'awaiting-approved-person', label: 'Waiting for the approved person', description: 'Enrolment is submitted by someone who is not the approved person. The approved person has not confirmed.' },
  { id: 'awaiting-regulator', label: 'Waiting for the regulator', description: 'The approved person has confirmed. The regulator is checking the registration.' },
  { id: 'approved', label: 'Approved', description: 'The regulator has approved the registration. Two approved persons, a delegate and a team.' }
]

const ORG = {
  name: 'Direct Producer Ltd',
  companyNumber: '12345678',
  status: 'Active',
  nation: 'England',
  regulator: 'Environment Agency',
  organisationId: '100 220'
}
const OFFICE = ['123 Business Park', 'Unit 4A', 'Reading', 'Berkshire', 'RG1 1AA']
// What Companies House holds once it has caught up with a change made there.
const OFFICE_UPDATED = ['Unit 7, Sample Business Park', 'Reading', 'Berkshire', 'RG2 4ZZ']

const SUBMITTED_ON = '2 November 2026'
const CONFIRMED_ON = '5 November 2026'
const APPROVED_ON = '6 November 2026'

const ROLES = {
  approved: { label: 'Approved person', hint: 'A director or other officer of the company. Signs off the registration and is who the regulator writes to.' },
  delegate: { label: 'Delegated person', hint: 'Manages the account and submits data for an approved person.' },
  team: { label: 'Team member', hint: 'Can upload data. Cannot manage the account or submit data.' }
}

// Officers listed at Companies House for this company. All fake.
const OFFICERS = [
  { id: 'bob', name: 'Bob Mould', role: 'Director' },
  { id: 'fatima', name: 'Fatima Rahman', role: 'Director' },
  { id: 'joan', name: 'Joan Ellis', role: 'Company secretary' }
]

// The same register as the enrolment journey.
const SCHEMES = require('../data/compliance-schemes')
const YEARS = ['2027', '2028']

const ME = { name: 'Adele Smith', jobTitle: 'Packaging compliance manager', telephone: '01632 960001', email: 'adele.smith@direct-producer.com' }

function seedPeople (state) {
  const me = { id: 'me', name: ME.name, email: ME.email, role: 'delegate', status: 'active', you: true, actingFor: 'bob' }
  const bob = { id: 'bob', name: 'Bob Mould', email: 'bob.mould@direct-producer.com', role: 'approved', status: 'active', companiesHouseRole: 'Director', telephone: '02222777777' }
  if (state === 'approved-person-approved') {
    return [Object.assign({}, bob, { name: ME.name, email: ME.email, telephone: ME.telephone, you: true })]
  }
  if (state === 'approved-person-enrolled') {
    // The signed-in user is the approved person, so there is no delegate yet.
    return [Object.assign({}, bob, { name: ME.name, email: ME.email, telephone: ME.telephone, you: true, status: 'awaiting-regulator' })]
  }
  if (state === 'awaiting-approved-person') {
    return [me, Object.assign({}, bob, { status: 'invited', invitedOn: formatDate(daysAgo(2)) })]
  }
  if (state === 'awaiting-regulator') {
    return [me, Object.assign({}, bob, { status: 'awaiting-regulator' })]
  }
  return [
    me,
    bob,
    { id: 'fatima', name: 'Fatima Rahman', email: 'fatima.rahman@direct-producer.com', role: 'approved', status: 'active', companiesHouseRole: 'Director', telephone: '02222888888' },
    { id: 'chris', name: 'Chris Campbell', email: 'chris.campbell@direct-producer.com', role: 'team', status: 'active', jobTitle: 'Packaging technician', telephone: '02222999999' },
    { id: 'tom', name: 'Tom Bond', email: 'tom.bond@direct-producer.com', role: 'team', status: 'invited', invitedOn: formatDate(daysAgo(4)) }
  ]
}

function resetTo (d, state) {
  d.manageState = state
  d.manageSeed = SEED_VERSION
  // A change of state is news, so the Overview shows its status banner once and then drops it.
  d.manageStatusBanner = true
  // The approved person is a director of the company; the other states sign in as a delegated person.
  d.manageMe = Object.assign({}, ME, state.indexOf('approved-person-') === 0 ? { jobTitle: 'Director' } : {})
  d.managePeople = seedPeople(state)
  d.manageOrg = { tradingName: 'Not provided', office: OFFICE, syncedOn: formatDate(daysAgo(7)), refreshes: 0 }
  d.manageScheme = { name: 'Biffpack', year: '2027' }
  d.manageSchemeRequest = null
  delete d.managePending
  delete d.managePendingScheme
  delete d.manageFlash
}

// Dates for the Companies House check, relative to today so the example never goes stale.
const formatDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000)
// The regulator's service level is 28 days from submission.
const DECISION_DAYS = 28
const DECISION_BY = (() => {
  const d = new Date(2026, 10, 2) // the submission date above
  d.setDate(d.getDate() + DECISION_DAYS)
  return formatDate(d)
})()

const ROLE_ORDER = { approved: 0, delegate: 1, team: 2 }

function buildAcct (d) {
  const state = d.manageState
  const current = STATES.find((s) => s.id === state)
  const people = d.managePeople
  const byRole = (r) => people.filter((p) => p.role === r)
  // Both states where the approved person has confirmed and the regulator is checking.
  const withRegulator = state === 'awaiting-regulator' || state === 'approved-person-enrolled'
  const isApproved = state === 'approved' || state === 'approved-person-approved'
  const requests = []
  const roleName = (p) => ROLES[p.role].label.toLowerCase()
  people.filter((p) => p.status === 'invited').forEach((p) => requests.push({
    kind: 'Invitation', who: label(p), email: p.email, detail: ROLES[p.role].label, when: p.invitedOn ? 'Sent ' + p.invitedOn : undefined,
    text: 'Waiting for ' + nameAndEmail(p.name, p.email) + ' to accept the invitation as ' + roleName(p) + '.', status: 'Waiting', colour: 'yellow', waitingOn: 'people', personId: p.id
  }))
  // While the registration is with the regulator, the approved person's approval is the
  // registration itself, so it is not listed as a separate request.
  people.filter((p) => p.status === 'awaiting-regulator' && !(withRegulator && p.role === 'approved')).forEach((p) => requests.push({
    kind: 'Regulator check', who: label(p), detail: 'Waiting for the regulator to approve them as ' + roleName(p),
    text: label(p) + ' is waiting for the regulator to approve them as ' + roleName(p) + '.', status: 'With the regulator', colour: 'blue', waitingOn: 'regulator', personId: p.id
  }))
  if (withRegulator) {
    requests.unshift({ kind: 'Registration', text: 'Your registration was submitted on ' + SUBMITTED_ON + '. The regulator will reply by ' + DECISION_BY + '.', status: 'With the regulator', colour: 'blue', waitingOn: 'regulator' })
  }
  if (d.manageSchemeRequest) {
    requests.push({
      kind: 'Compliance scheme', who: 'Compliance scheme', detail: 'Change to ' + d.manageSchemeRequest.name + ' from ' + d.manageSchemeRequest.year,
      text: 'Change to ' + d.manageSchemeRequest.name + ' from ' + d.manageSchemeRequest.year + '. The regulator will tell you when they have reviewed it.', status: 'With the regulator', colour: 'blue', waitingOn: 'regulator', scheme: true
    })
  }
  // The registration is a process, so it is shown as steps rather than as a request.
  const confirmed = state !== 'awaiting-approved-person'
  const registrationSteps = isApproved ? null : [
    { title: 'Registration submitted', hint: SUBMITTED_ON, status: 'Completed' },
    { title: 'Approved person confirms', hint: state === 'approved-person-enrolled' ? 'Confirmed by you on ' + SUBMITTED_ON : confirmed ? 'Confirmed on ' + CONFIRMED_ON : 'Waiting for the approved person', status: confirmed ? 'Completed' : 'In progress' },
    { title: 'Regulator checks the registration', hint: confirmed ? 'The regulator will reply within ' + DECISION_DAYS + ' days, by ' + DECISION_BY : undefined, status: confirmed ? 'In progress' : 'Not started' },
    { title: 'Registration approved', status: 'Not started' }
  ]
  return {
    state,
    stateLabel: current.label,
    states: STATES,
    approved: isApproved,
    waitingForApprovedPerson: state === 'awaiting-approved-person',
    waitingForRegulator: withRegulator,
    myRole: (people.find((p) => p.you) || {}).role,
    org: Object.assign({}, ORG, d.manageOrg),
    me: d.manageMe,
    people: people.slice().sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]),
    approvedPeople: byRole('approved'),
    delegates: byRole('delegate'),
    teamMembers: byRole('team'),
    roles: ROLES,
    scheme: d.manageScheme,
    schemeRequest: d.manageSchemeRequest,
    requests,
    registrationSteps,
    submittedOn: SUBMITTED_ON,
    decisionBy: DECISION_BY,
    approvedOn: APPROVED_ON
  }
}

const RETURNABLE = ['home', 'people', 'organisation', 'compliance-scheme', 'requests', 'your-details']
const returnUrl = (q) => {
  const page = String(q || '').replace(base, '').split('?')[0]
  return base + (RETURNABLE.indexOf(page) === -1 ? 'home' : page)
}

const label = (p) => p.name || p.email
// "Joan Ellis at joan@ellis.com": every invitation and reminder names the person and their email.
const nameAndEmail = (name, email) => (name ? name + ' at ' + email : email)

module.exports = function (router) {
  const root = base.replace(/\/$/, '')

  router.use(root, (req, res, next) => {
    const d = req.session.data
    if (!d.manageState || d.manageSeed !== SEED_VERSION) resetTo(d, d.manageState || 'awaiting-regulator')
    res.locals.acct = buildAcct(d)
    res.locals.base = base
    res.locals.currentUrl = req.originalUrl
    res.locals.svcName = 'Manage waste organisation profile'
    res.locals.phaseTag = 'Manage Prototype'

    // Requests the user is waiting on, not counting the registration (shown as steps).
    const waiting = res.locals.acct.requests.filter((r) => r.kind !== 'Registration').length
    const section = req.path.split('/')[1] || ''
    const is = (...names) => names.indexOf(section) !== -1
    res.locals.navigation = [
      { href: base + 'home', text: 'Overview', active: is('home') },
      { href: base + 'people', text: 'People', active: is('people', 'person', 'add-role', 'add-approved', 'add-details', 'add-check') },
      { href: base + 'organisation', text: 'Organisation', active: is('organisation', 'trading-name') },
      { href: base + 'compliance-scheme', text: 'Compliance scheme', active: is('compliance-scheme', 'scheme-change', 'scheme-year', 'scheme-check') },
      { href: base + 'requests', text: 'Requests' + (waiting ? ' (' + waiting + ')' : ''), active: is('requests') },
      { href: base + 'your-details', text: 'Your details', active: is('your-details', 'manage-details') },
      { href: base + 'signed-out', text: 'Sign out' }
    ]
    // The start page can hide the controls, so a session can be shown without them.
    res.locals.prototypeControls = d.manageHideControls ? undefined : VIEW_ROOT + '/_state-switcher.html'
    next()
  })

  // Signed out: no account navigation, and no state switcher.
  router.get(root + '/signed-out', (req, res) => {
    res.locals.navigation = undefined
    res.locals.prototypeControls = undefined
    res.render(VIEW_ROOT + '/signed-out')
  })

  router.get(root + '/state/:state', (req, res) => {
    const state = STATES.find((s) => s.id === req.params.state)
    if (state) resetTo(req.session.data, state.id)
    res.redirect(returnUrl(req.query.return))
  })

  // Pages that show a one-off confirmation banner.
  ;['home', 'people', 'organisation', 'compliance-scheme', 'requests', 'your-details'].forEach((page) => {
    router.get(root + '/' + page, (req, res) => {
      const d = req.session.data
      const flash = d.manageFlash
      delete d.manageFlash
      // The status banner shows on the first visit to the Overview after the state changes,
      // then not again until it changes. Banners after an action (flash) are shown once too.
      const showStatusBanner = page === 'home' && !!d.manageStatusBanner
      if (showStatusBanner) d.manageStatusBanner = false
      res.render(VIEW_ROOT + '/' + page, { flash, showStatusBanner })
    })
  })

  // --- Organisation: Companies House data and its lag ----------------------

  // Companies House data reaches us through a cache, so a change made at
  // Companies House does not show straight away. The first check finds nothing
  // new; the second picks up the change.
  router.post(root + '/organisation/refresh', (req, res) => {
    const d = req.session.data
    d.manageOrg.refreshes += 1
    d.manageOrg.syncedOn = formatDate(new Date())
    if (d.manageOrg.refreshes >= 2) {
      d.manageOrg.office = OFFICE_UPDATED
      d.manageFlash = { text: 'We found changes at Companies House and updated your registered office.' }
    } else {
      d.manageFlash = { text: 'We checked Companies House and found no changes. If you have just updated your details there, they can take up to 24 hours to reach us.', neutral: true }
    }
    res.redirect(base + 'organisation')
  })

  router.get(root + '/trading-name', (req, res) => res.render(VIEW_ROOT + '/trading-name', { current: req.session.data.manageOrg.tradingName }))
  router.post(root + '/trading-name', (req, res) => {
    // Optional: leaving it empty clears the trading name.
    const value = (req.body.tradingName || '').trim()
    req.session.data.manageOrg.tradingName = value || 'Not provided'
    req.session.data.manageFlash = { text: 'Additional organisation details updated' }
    res.redirect(base + 'organisation')
  })

  // --- Your details --------------------------------------------------------

  router.get(root + '/manage-details', (req, res) => {
    const me = res.locals.acct.me
    const parts = (me.name || '').split(' ')
    const values = Object.assign({ firstName: me.firstName || parts[0], lastName: me.lastName || parts.slice(1).join(' ') }, { email: me.email, telephone: me.telephone, jobTitle: me.jobTitle })
    res.render(VIEW_ROOT + '/manage-details', { values })
  })
  router.post(root + '/manage-details', (req, res) => {
    const values = {}
    ;['firstName', 'lastName', 'email', 'telephone', 'jobTitle'].forEach((k) => { values[k] = (req.body[k] || '').trim() })
    const errors = {}
    if (!values.firstName) errors.firstName = 'Enter your first name'
    if (!values.lastName) errors.lastName = 'Enter your last name'
    if (!values.email) errors.email = 'Enter an email address'
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Enter an email address in the correct format, like name@example.com'
    if (!values.telephone) errors.telephone = 'Enter your telephone number'
    if (!values.jobTitle) errors.jobTitle = 'Enter your role in the organisation'
    if (Object.keys(errors).length) return res.render(VIEW_ROOT + '/manage-details', { values, errors })
    Object.assign(req.session.data.manageMe, values, { name: values.firstName + ' ' + values.lastName })
    req.session.data.manageFlash = { text: 'Your details updated' }
    res.redirect(base + 'your-details')
  })

  // --- People: adding someone ---------------------------------------------
  // role -> (approved person: choose from Companies House) -> details -> check

  const pending = (req) => req.session.data.managePending

  router.get(root + '/add-role', (req, res) => res.render(VIEW_ROOT + '/add-role', {}))
  router.post(root + '/add-role', (req, res) => {
    const role = req.body.role
    if (!ROLES[role]) return res.render(VIEW_ROOT + '/add-role', { error: true })
    req.session.data.managePending = { role }
    res.redirect(base + (role === 'approved' ? 'add-approved' : 'add-details'))
  })

  // Making an existing delegated person or team member an approved person goes through the
  // same journey as adding one, because the regulator has to approve them. Their email and
  // telephone number carry over, and they replace the existing entry rather than adding a second.
  router.get(root + '/person/:id/make-approved', (req, res, next) => {
    const p = (req.session.data.managePeople || []).find((x) => x.id === req.params.id)
    if (!p || p.role === 'approved' || p.you) return next()
    req.session.data.managePending = { role: 'approved', promoteId: p.id, email: p.email, telephone: p.telephone }
    res.redirect(base + 'add-approved')
  })

  // Officers not already on the account.
  const availableOfficers = (acct) => OFFICERS.filter((o) => !acct.people.some((p) => p.id === o.id))

  router.get(root + '/add-approved', (req, res) => {
    if (!pending(req) || pending(req).role !== 'approved') return res.redirect(base + 'add-role')
    res.render(VIEW_ROOT + '/add-approved', { officers: availableOfficers(res.locals.acct) })
  })
  router.post(root + '/add-approved', (req, res) => {
    const p = pending(req)
    if (!p || p.role !== 'approved') return res.redirect(base + 'add-role')
    const officers = availableOfficers(res.locals.acct)
    const choice = req.body.officer
    const officer = officers.find((o) => o.id === choice)
    if (!officer && choice !== 'other') return res.render(VIEW_ROOT + '/add-approved', { officers, error: true })
    if (officer) {
      p.officerId = officer.id
      p.name = officer.name
      p.companiesHouseRole = officer.role
    } else {
      delete p.officerId
      p.other = true
    }
    res.redirect(base + (officer ? 'add-details' : 'add-approved-other'))
  })

  // "Someone else": they are not an officer listed at Companies House, so
  // they cannot be an approved person. Send the user to put that right first.
  router.get(root + '/add-approved-other', (req, res) => {
    if (!pending(req) || !pending(req).other) return res.redirect(base + 'add-approved')
    res.render(VIEW_ROOT + '/add-approved-other', {})
  })

  router.get(root + '/add-details', (req, res) => {
    const p = pending(req)
    if (!p) return res.redirect(base + 'add-role')
    res.render(VIEW_ROOT + '/add-details', { member: p, values: { firstName: p.firstName, lastName: p.lastName, email: p.email, telephone: p.telephone, jobTitle: p.jobTitle, actingFor: p.actingFor } })
  })
  router.post(root + '/add-details', (req, res) => {
    const p = pending(req)
    if (!p) return res.redirect(base + 'add-role')
    const acct = res.locals.acct
    const email = (req.body.email || '').trim()
    const firstName = (req.body.firstName || '').trim()
    const lastName = (req.body.lastName || '').trim()
    const nameEntered = [firstName, lastName].filter(Boolean).join(' ')
    const telephone = (req.body.telephone || '').trim()
    const jobTitle = (req.body.jobTitle || '').trim()
    const actingFor = req.body.actingFor
    const errors = {}
    if (p.role !== 'approved' && !firstName) errors.firstName = 'Enter their first name'
    if (p.role !== 'approved' && !lastName) errors.lastName = 'Enter their last name'
    if (p.role !== 'approved' && !jobTitle) errors.jobTitle = 'Enter their role in the organisation'
    if (!email) errors.email = 'Enter an email address'
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter an email address in the correct format, like name@example.com'
    else if (acct.people.some((x) => x.id !== p.promoteId && x.email.toLowerCase() === email.toLowerCase())) errors.email = 'This person is already on your account'
    if (!telephone) errors.telephone = 'Enter their telephone number'
    const needsActingFor = p.role === 'delegate' && acct.approvedPeople.length > 1
    if (needsActingFor && !acct.approvedPeople.some((a) => a.id === actingFor)) errors.actingFor = 'Select who they will act for'
    if (Object.keys(errors).length) {
      return res.render(VIEW_ROOT + '/add-details', { member: p, error: true, errors, values: { firstName, lastName, email, telephone, jobTitle, actingFor } })
    }
    p.email = email
    p.firstName = firstName
    p.lastName = lastName
    p.nameEntered = nameEntered
    p.telephone = telephone
    if (p.role !== 'approved') p.jobTitle = jobTitle
    p.actingFor = needsActingFor ? actingFor : (acct.approvedPeople[0] || {}).id
    res.redirect(base + 'add-check')
  })

  router.get(root + '/add-check', (req, res) => {
    const p = pending(req)
    if (!p || !p.email) return res.redirect(base + 'add-role')
    const actingFor = res.locals.acct.approvedPeople.find((a) => a.id === p.actingFor)
    res.render(VIEW_ROOT + '/add-check', { member: p, actingFor })
  })
  router.post(root + '/add-check', (req, res) => {
    const d = req.session.data
    const p = pending(req)
    if (!p || !p.email) return res.redirect(base + 'add-role')
    if (p.promoteId) d.managePeople = d.managePeople.filter((x) => x.id !== p.promoteId)
    d.managePeople.push({
      id: p.officerId || ('p' + Date.now()),
      name: p.role === 'approved' ? (p.name || '') : (p.nameEntered || ''),
      email: p.email,
      role: p.role,
      status: 'invited',
      invitedOn: formatDate(new Date()),
      actingFor: p.role === 'delegate' ? p.actingFor : undefined,
      companiesHouseRole: p.companiesHouseRole,
      jobTitle: p.jobTitle,
      telephone: p.telephone
    })
    d.manageFlash = { text: 'Invitation sent to ' + nameAndEmail(p.role === 'approved' ? p.name : p.nameEntered, p.email) }
    delete d.managePending
    res.redirect(base + 'people')
  })

  // --- People: one person --------------------------------------------------

  const person = (req) => (req.session.data.managePeople || []).find((p) => p.id === req.params.id)

  router.get(root + '/person/:id', (req, res, next) => {
    const p = person(req)
    if (!p) return next()
    const flash = req.session.data.manageFlash
    delete req.session.data.manageFlash
    const actingFor = res.locals.acct.people.find((x) => x.id === p.actingFor)
    const actingForThem = res.locals.acct.people.filter((x) => x.actingFor === p.id)
    res.render(VIEW_ROOT + '/person', { p, actingFor, actingForThem, flash })
  })

  router.get(root + '/person/:id/resend', (req, res, next) => {
    const p = person(req)
    if (!p || p.status !== 'invited') return next()
    p.invitedOn = formatDate(new Date())
    req.session.data.manageFlash = { text: 'Invitation sent to ' + nameAndEmail(p.name, p.email) }
    res.redirect(base + (req.query.return === 'requests' ? 'requests' : 'person/' + p.id))
  })

  // Cancel an invitation that has not been accepted. Its own confirmation, as
  // the person has not joined the account yet, so nothing is removed from it.
  router.get(root + '/person/:id/cancel-invitation', (req, res, next) => {
    const p = person(req)
    if (!p || p.status !== 'invited') return next()
    res.render(VIEW_ROOT + '/person-cancel-invitation', { p })
  })
  router.post(root + '/person/:id/cancel-invitation', (req, res, next) => {
    const p = person(req)
    if (!p || p.status !== 'invited') return next()
    const d = req.session.data
    d.managePeople = d.managePeople.filter((x) => x !== p)
    d.manageFlash = { text: 'Invitation to ' + nameAndEmail(p.name, p.email) + ' cancelled' }
    res.redirect(base + 'requests')
  })

  // Withdraw a compliance scheme change that is with the regulator.
  router.get(root + '/requests/withdraw-scheme', (req, res) => {
    if (req.session.data.manageSchemeRequest) {
      req.session.data.manageSchemeRequest = null
      req.session.data.manageFlash = { text: 'You withdrew your compliance scheme change' }
    }
    res.redirect(base + 'requests')
  })

  // Change what a delegate or team member can do. Approved persons are
  // approved by the regulator, so their role is not changed here.
  router.get(root + '/person/:id/role', (req, res, next) => {
    const p = person(req)
    if (!p || p.role === 'approved' || p.you) return next()
    res.render(VIEW_ROOT + '/person-role', { p })
  })
  router.post(root + '/person/:id/role', (req, res, next) => {
    const p = person(req)
    if (!p || p.role === 'approved' || p.you) return next()
    const role = req.body.role
    if (role !== 'delegate' && role !== 'team') return res.render(VIEW_ROOT + '/person-role', { p, error: true })
    p.role = role
    p.actingFor = role === 'delegate' ? ((res.locals.acct.approvedPeople[0] || {}).id) : undefined
    req.session.data.manageFlash = { text: 'Role updated for ' + label(p) }
    res.redirect(base + 'person/' + p.id)
  })

  // Removing someone. The only approved person cannot be removed. Removing an
  // approved person moves their delegates to another approved person.
  router.get(root + '/person/:id/remove', (req, res, next) => {
    const p = person(req)
    if (!p || p.you) return next()
    const acct = res.locals.acct
    const others = acct.approvedPeople.filter((a) => a.id !== p.id)
    const blocked = p.role === 'approved' && others.length === 0
    const moves = p.role === 'approved' ? acct.people.filter((x) => x.actingFor === p.id) : []
    res.render(VIEW_ROOT + '/person-remove', { p, blocked, moves, successor: others[0] })
  })
  router.post(root + '/person/:id/remove', (req, res, next) => {
    const p = person(req)
    if (!p || p.you) return next()
    const d = req.session.data
    const others = d.managePeople.filter((a) => a.role === 'approved' && a.id !== p.id)
    if (p.role === 'approved' && others.length === 0) return res.redirect(base + 'person/' + p.id + '/remove')
    d.managePeople = d.managePeople.filter((x) => x !== p)
    if (p.role === 'approved') d.managePeople.forEach((x) => { if (x.actingFor === p.id) x.actingFor = others[0].id })
    d.manageFlash = { text: label(p) + ' has been removed from your account' }
    res.redirect(base + 'people')
  })

  // --- Compliance scheme: scheme -> year -> check --------------------------

  router.get(root + '/scheme-change', (req, res) => res.render(VIEW_ROOT + '/scheme-change', { schemes: SCHEMES, current: (req.session.data.managePendingScheme || {}).name || req.session.data.manageScheme.name }))
  router.post(root + '/scheme-change', (req, res) => {
    const name = req.body.scheme
    if (SCHEMES.indexOf(name) === -1) return res.render(VIEW_ROOT + '/scheme-change', { schemes: SCHEMES, current: '', error: true })
    req.session.data.managePendingScheme = { name }
    res.redirect(base + 'scheme-year')
  })
  router.get(root + '/scheme-year', (req, res) => {
    if (!req.session.data.managePendingScheme) return res.redirect(base + 'scheme-change')
    res.render(VIEW_ROOT + '/scheme-year', { years: YEARS, scheme: req.session.data.managePendingScheme })
  })
  router.post(root + '/scheme-year', (req, res) => {
    const s = req.session.data.managePendingScheme
    if (!s) return res.redirect(base + 'scheme-change')
    if (YEARS.indexOf(req.body.year) === -1) return res.render(VIEW_ROOT + '/scheme-year', { years: YEARS, scheme: s, error: true })
    s.year = req.body.year
    res.redirect(base + 'scheme-check')
  })
  router.get(root + '/scheme-check', (req, res) => {
    const s = req.session.data.managePendingScheme
    if (!s || !s.year) return res.redirect(base + 'scheme-change')
    res.render(VIEW_ROOT + '/scheme-check', { scheme: s })
  })
  router.post(root + '/scheme-check', (req, res) => {
    const d = req.session.data
    const s = d.managePendingScheme
    if (!s || !s.year) return res.redirect(base + 'scheme-change')
    delete d.managePendingScheme
    if (res.locals.acct.approved) {
      // Approved: the change goes to the regulator, so the regulator can warn the old scheme.
      d.manageSchemeRequest = { name: s.name, year: s.year }
      d.manageFlash = { text: 'You asked to change your compliance scheme. The regulator will review it.' }
    } else {
      d.manageScheme = { name: s.name, year: s.year }
      d.manageFlash = { text: 'Compliance scheme updated' }
    }
    res.redirect(base + 'compliance-scheme')
  })

  // --- Pages with no route of their own -----------------------------------

  router.get(root + '{/:page}', (req, res, next) => {
    // The bare URL (the confirmation pages' "Go to your account" buttons) lands on the overview.
    if (!req.params.page) return res.redirect(base + 'home')
    const page = req.params.page.replace(/\.html$/, '')
    if (page.split('/').includes('..') || page.startsWith('_')) return next()
    res.render(VIEW_ROOT + '/' + page, { states: STATES }, (err, html) => {
      if (err) return next()
      res.send(html)
    })
  })
}
