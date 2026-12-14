/**
 * Manage Account - services (scaffold).
 *
 * A separate take on the account, built beside manage-account-journey.js so the two can be
 * compared. It follows the "one set of users, roles per service, plus one organisation Admin"
 * model:
 *   - the account ("Waste and circular economy") lists the services the organisation holds
 *   - each person has one role in each service they use (approved person, delegated person,
 *     team member), stored as person.roles.<service>
 *   - the only organisation-wide role is Admin (person.admin), which comes from Defra ID
 *     and is not something anyone is invited to
 *   - registration status, people and requests belong to a service, not to the account
 *
 * Only one service exists so far: Report packaging data (RPD). The people pages are copies of
 * the ones in manage-account/, which read a projection of the data: a person's `role` is their
 * role in the service being viewed. Changes are written back to person.roles.
 *
 * Signed in as Priya Nair, who enrolled the organisation (so is Admin) and is the approved
 * person for Report packaging data.
 *
 * States (session data svc11State), switched from the prototype controls:
 *   approved           Priya completed enrolment and the regulator approved it
 *   awaiting-regulator Priya completed enrolment; the regulator is checking
 *   no-services        the account exists but holds no service yet
 *
 * Not built yet: Add a service and the hand-over into a service, Organisation, Your details,
 * Sign out.
 *
 * Views: app/views/Manage Account/prototype/create-and-manage-account-1-1-0/services/
 * URLs:  /manage-account/create-and-manage-account-1-1-0/services/home
 *        /manage-account/create-and-manage-account-1-1-0/services/report-packaging-data/<page>
 * All names and details are made up.
 */
const PROTOTYPE = 'create-and-manage-account-1-1-0'
const accountBase = '/manage-account/' + PROTOTYPE + '/services/'
const VIEW_ROOT = 'Manage Account/prototype/' + PROTOTYPE + '/services'

// The sections each service shows in its secondary navigation, and the pages that belong to each.
const SECTIONS = {
  overview: { text: 'Overview', pages: ['overview'] },
  people: { text: 'Access', pages: ['people', 'person', 'add-role', 'add-approved', 'add-approved-other', 'add-who', 'add-details', 'add-check'] },
  'compliance-scheme': { text: 'Compliance scheme', pages: ['compliance-scheme', 'scheme', 'scheme-year', 'scheme-check'] },
  requests: { text: 'Requests', pages: ['requests'] }
}
const DEFAULT_SECTIONS = ['overview', 'people', 'requests']

// Only Report packaging data has a compliance scheme.
const SERVICE = { id: 'rpd', slug: 'report-packaging-data', name: 'Report packaging data', sections: ['overview', 'people', 'compliance-scheme', 'requests'] }
// Every service the account can hold. Each has its own people and requests; a person has one
// role per service. Report packaging data comes first and is the one the prototype states drive.
const SERVICES = [
  SERVICE,
  { id: 'batteries', slug: 'batteries', name: 'Batteries', sections: DEFAULT_SECTIONS },
  { id: 'exporters', slug: 'exporters', name: 'Exporters', sections: DEFAULT_SECTIONS }
]
const svc11Base = accountBase + SERVICE.slug + '/'
// The hand-over: adding Report packaging data from the account.
const addBase = accountBase + 'add-service/' + SERVICE.slug + '/'
const OTHER_SERVICES = ['Batteries', 'Exporters']

// Bump this whenever the example data changes, so a session holding old data reseeds itself.
const SEED_VERSION = 3

const STATES = [
  { id: 'approved', label: 'Approved person completed enrolment, regulator approved', description: 'Priya is Admin and the approved person. The regulator has approved Report packaging data. She is the only person in it.' },
  { id: 'awaiting-approved-person', label: 'Waiting for the approved person', description: 'Priya is Admin and a delegated person. She submitted the registration for an approved person who has not confirmed yet.' },
  { id: 'awaiting-regulator', label: 'Approved person completed enrolment', description: 'Priya is Admin and the approved person. The regulator is checking the registration.' },
  { id: 'no-services', label: 'Edge case: account created, no services yet', description: 'Priya has an account for the organisation but has not added a service. Enrolment does not end here; it shows Add a service from nothing.' }
]

const ORG = {
  name: 'Direct Producer Ltd', companyNumber: '12345678', status: 'Active', nation: 'England', regulator: 'Environment Agency', organisationId: '100 220',
  office: ['123 Business Park', 'Unit 4A', 'Reading', 'Berkshire', 'RG1 1AA']
}

// The register of schemes and the reporting years, as in the enrolment journey.
const SCHEMES = require('../data/compliance-schemes')
const YEARS = ['2027', '2028']

const SUBMITTED_ON = '2 November 2026'
const APPROVED_ON = '6 November 2026'

const ROLES = {
  approved: { label: 'Approved person', hint: 'A director or other officer of the company. Signs off the registration and is who the regulator writes to.' },
  delegate: { label: 'Delegated person', hint: 'Manages the account and submits data for an approved person.' },
  team: { label: 'Team member', hint: 'Can upload data. Cannot manage the account or submit data.' }
}
const ROLE_ORDER = { approved: 0, delegate: 1, team: 2 }

// Officers listed at Companies House for this company. All fake.
const OFFICERS = [
  { id: 'bob', name: 'Bob Mould', role: 'Director' },
  { id: 'fatima', name: 'Fatima Rahman', role: 'Director' },
  { id: 'joan', name: 'Joan Ellis', role: 'Company secretary' }
]

// A larger board, for showing how the Add a person page copes with a long Companies House list.
const LARGE_OFFICERS = [
  { id: 'bob', name: 'Bob Mould', role: 'Director' },
  { id: 'fatima', name: 'Fatima Rahman', role: 'Director' },
  { id: 'joan', name: 'Joan Ellis', role: 'Company secretary' },
  { id: 'amara', name: 'Amara Okafor', role: 'Director' },
  { id: 'callum', name: 'Callum Reid', role: 'Director' },
  { id: 'dina', name: 'Dina Haddad', role: 'Director' },
  { id: 'elliot', name: 'Elliot Banks', role: 'Director' },
  { id: 'freya', name: 'Freya Lindqvist', role: 'Director' },
  { id: 'gareth', name: 'Gareth Pugh', role: 'Director' },
  { id: 'hannah', name: 'Hannah Osei', role: 'Director' },
  { id: 'imran', name: 'Imran Qureshi', role: 'Director' },
  { id: 'janet', name: 'Janet Whitlock', role: 'Director' },
  { id: 'kofi', name: 'Kofi Mensah', role: 'Director' },
  { id: 'lucia', name: 'Lucia Romero', role: 'Assistant company secretary' }
]

// The Companies House list for this session: the large board when the start page asks for it.
const officersFor = (d) => (d.svc11LargeBoard ? LARGE_OFFICERS : OFFICERS)

const ME = { name: 'Priya Nair', jobTitle: 'Director', telephone: '01632 960002', email: 'priya.nair@direct-producer.com', admin: true }

const formatDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const DECISION_DAYS = 28
// The regulator's service level is 28 days from submission.
const decisionBy = (from) => { const d = new Date(from); d.setDate(d.getDate() + DECISION_DAYS); return formatDate(d) }
const DECISION_BY = decisionBy(new Date(2026, 10, 2)) // from the submission date above

const label = (p) => p.name || p.email
const nameAndEmail = (name, email) => (name ? name + ' at ' + email : email)

const holdsService = (state) => state !== 'no-services'

// The officer who is invited as approved person when someone else is chosen.
const officerPerson = (o, invitedOn, def) => ({
  id: o.id, name: o.name, email: o.email || (o.name.toLowerCase().replace(/[^a-z]+/g, '.') + '@direct-producer.com'), telephone: o.telephone,
  roles: { [(def || SERVICE).id]: 'approved' }, status: 'invited', invitedOn, companiesHouseRole: o.role
})

// People already added to the account from the People page, before any service. One is listed
// at Companies House and one is not; one has accepted and one has not.
const seedAccountPeople = () => [
  {
    id: 'joan', name: 'Joan Ellis', email: 'joan.ellis@direct-producer.com', telephone: '01632 960014',
    companiesHouseRole: 'Company secretary', onCompaniesHouse: true, roles: {}, status: 'active', global: true
  },
  {
    id: 'sam-taylor', name: 'Sam Taylor', email: 'sam.taylor@direct-producer.com', telephone: '01632 960027',
    jobTitle: 'Finance manager', roles: {}, status: 'active', global: true
  },
  {
    id: 'aisha-khan', name: 'Aisha Khan', email: 'aisha.khan@direct-producer.com',
    jobTitle: 'Compliance officer', roles: {}, status: 'invited', invitedOn: formatDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)), global: true
  }
]

function seedPeople (state, officer) {
  const people = seedServicePeople(state, officer)
  // An officer invited as approved person is that person, not a second entry.
  return people.concat(seedAccountPeople().filter((x) => !people.some((p) => p.id === x.id)))
}

function seedServicePeople (state, officer) {
  const priya = {
    id: 'priya', name: ME.name, email: ME.email, telephone: ME.telephone, jobTitle: ME.jobTitle,
    you: true, admin: true, status: 'active', companiesHouseRole: 'Director',
    roles: holdsService(state) ? { [SERVICE.id]: 'approved' } : {}
  }
  if (state === 'awaiting-regulator') priya.status = 'awaiting-regulator'
  if (state === 'awaiting-approved-person') {
    // Priya submitted for someone else, so she is a delegated person and the officer is invited.
    priya.roles = { [SERVICE.id]: 'delegate' }
    return [priya, officerPerson(officer || OFFICERS[0], formatDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)))]
  }
  return [priya]
}

// Reseeding Report packaging data's people must not drop anyone's roles in other services.
function keepOtherServices (before, after) {
  before.forEach((old) => {
    const roles = Object.assign({}, old.roles)
    delete roles[SERVICE.id]
    if (!Object.keys(roles).length && old.roles[SERVICE.id]) return
    const statuses = Object.assign({}, old.statuses)
    delete statuses[SERVICE.id]
    const now = after.find((p) => p.id === old.id)
    if (now) {
      Object.assign(now.roles, roles)
      now.statuses = Object.assign({}, now.statuses, statuses)
    } else {
      after.push(Object.assign({}, old, { roles, statuses }))
    }
  })
  return after
}

function resetTo (d, state, officer) {
  d.svc11State = state
  d.svc11Seed = SEED_VERSION
  // A change of state is news, so the pages show a status banner once and then drop it.
  d.svc11StatusBanner = true
  d.svc11Me = Object.assign({}, ME)
  d.svc11People = seedPeople(state, officer)
  d.svc11Scheme = { name: 'Biffpack', year: '2027' }
  delete d.svc11SubmittedOn
  delete d.svc11Add
  delete d.svc11Pending
  delete d.svc11Flash
  delete d.svc11SchemeRequest
  delete d.svc11SchemeChange
  delete d.svc11TradingName
}

// What a service page sees: the people with a role in this service, each with `role` set to it.
// A person's status can differ by service (invited to one, active in another), so a status
// recorded for this service wins over their general one.
const inService = (d, def) => d.svc11People
  .filter((p) => p.roles[def.id])
  .map((p) => Object.assign({}, p, { role: p.roles[def.id], status: (p.statuses && p.statuses[def.id]) || p.status }))

// Whether and how the account holds a service. Report packaging data follows the state chosen
// in the prototype controls; Batteries and Exporters are held through their hand-over.
function serviceInfo (d, def) {
  if (def.id === SERVICE.id) {
    const state = d.svc11State
    return {
      held: holdsService(state),
      status: state === 'approved' ? 'approved' : (state === 'awaiting-approved-person' ? 'approved-person' : 'regulator'),
      submittedOn: d.svc11SubmittedOn || SUBMITTED_ON,
      decisionDate: d.svc11SubmittedOn ? decisionBy(new Date()) : DECISION_BY
    }
  }
  const rec = (d.svc11Other || {})[def.slug]
  return rec ? { held: true, status: rec.status, submittedOn: rec.submittedOn, decisionDate: rec.decisionBy, rec } : { held: false }
}

// The account as a page sees it. `def` is the service being viewed; account pages see Report
// packaging data's fields, as they always have.
function buildAcct (d, def) {
  def = def || SERVICE
  const state = d.svc11State
  const current = STATES.find((s) => s.id === state)
  const info = serviceInfo(d, def)
  const held = info.held
  const people = held ? inService(d, def) : []
  const byRole = (r) => people.filter((p) => p.role === r)
  const withRegulator = held && info.status === 'regulator'
  const waitingForApprovedPerson = held && info.status === 'approved-person'
  const isApproved = held && info.status === 'approved'
  const roleName = (p) => ROLES[p.role].label.toLowerCase()
  const requests = []
  // A registration made in this session was submitted today; the seeded ones, earlier.
  const submittedOn = info.submittedOn
  const decisionDate = info.decisionDate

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
    requests.unshift({ kind: 'Registration', text: 'Your registration was submitted on ' + submittedOn + '. The regulator will reply by ' + decisionDate + '.', status: 'With the regulator', colour: 'blue', waitingOn: 'regulator' })
  }

  // Once approved, a change of compliance scheme goes to the regulator. Only RPD has one.
  const schemeRequest = held && isApproved && def.id === SERVICE.id ? d.svc11SchemeRequest : undefined
  if (schemeRequest) {
    requests.push({
      kind: 'Compliance scheme', who: 'Compliance scheme', detail: 'Change to ' + schemeRequest.name + ' from ' + schemeRequest.year,
      text: 'Change to ' + schemeRequest.name + ' from ' + schemeRequest.year + '. The regulator will tell you when they have reviewed it.', status: 'With the regulator', colour: 'blue', waitingOn: 'regulator', scheme: true
    })
  }

  const waitingOn = byRole('approved')[0]
  const registrationSteps = held && !isApproved ? [
    { title: 'Registration submitted', hint: submittedOn, status: 'Completed' },
    { title: 'Approved person confirms', hint: waitingForApprovedPerson ? 'Waiting for ' + (waitingOn ? label(waitingOn) : 'the approved person') : 'Confirmed by you on ' + submittedOn, status: waitingForApprovedPerson ? 'In progress' : 'Completed' },
    { title: 'Regulator checks the registration', hint: waitingForApprovedPerson ? undefined : 'The regulator will reply within ' + DECISION_DAYS + ' days, by ' + decisionDate, status: waitingForApprovedPerson ? 'Not started' : 'In progress' },
    { title: 'Registration approved', status: 'Not started' }
  ] : null

  // The services on the account page, one card each.
  const services = SERVICES.map((sd) => {
    const i = serviceInfo(d, sd)
    if (!i.held) return null
    const ps = inService(d, sd)
    const m = ps.find((p) => p.you)
    return { id: sd.id, slug: sd.slug, name: sd.name, approved: i.status === 'approved', status: i.status, people: ps.length, myRole: m ? ROLES[m.role].label : '' }
  }).filter(Boolean)

  const me = people.find((p) => p.you)
  return {
    state,
    stateLabel: current.label,
    states: STATES,
    held,
    approved: isApproved,
    waitingForRegulator: withRegulator,
    waitingForApprovedPerson,
    approvedPersonName: waitingOn ? label(waitingOn) : undefined,
    myRole: me ? me.role : undefined,
    org: Object.assign({}, ORG, { tradingName: d.svc11TradingName || 'Not provided' }),
    me: d.svc11Me,
    services,
    people: people.slice().sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]),
    approvedPeople: byRole('approved'),
    delegates: byRole('delegate'),
    teamMembers: byRole('team'),
    roles: ROLES,
    requests,
    registrationSteps,
    submittedOn,
    decisionBy: decisionDate,
    // What this service asked when it was added (Batteries and Exporters).
    answers: info.rec ? { label: info.rec.questionKey, values: info.rec.answer } : undefined,
    scheme: held && def.id === SERVICE.id ? d.svc11Scheme : undefined,
    schemeRequest,
    approvedOn: APPROVED_ON
  }
}

module.exports = function (router) {
  const root = accountBase.replace(/\/$/, '')
  router.use(root, (req, res, next) => {
    const d = req.session.data
    if (!d.svc11State || d.svc11Seed !== SEED_VERSION) { resetTo(d, d.svc11State || 'approved'); delete d.svc11Other }
    const parts = req.path.split('/').filter(Boolean)
    const def = SERVICES.find((x) => x.slug === parts[0])
    const acct = buildAcct(d, def)
    res.locals.acct = acct
    res.locals.accountBase = accountBase
    // The service whose pages these are, and where they live.
    if (def) res.locals.service = def
    const here = def ? accountBase + def.slug + '/' : svc11Base
    res.locals.base = here
    res.locals.addBase = addBase
    res.locals.currentUrl = req.originalUrl
    res.locals.phaseTag = 'Services Prototype'
    // The start page can hide the controls, so a session can be shown without them.
    res.locals.prototypeControls = d.svc11HideControls ? undefined : VIEW_ROOT + '/_state-switcher.html'

    const inSvc = !!def
    const section = parts[1] || ''
    const home = { text: 'Services', href: accountBase + 'home' }
    // Primary navigation: the account, on every page. Everything to do with a service,
    // including adding one, sits under Services.
    const top = parts[0] || 'home'
    res.locals.navigation = [
      { href: accountBase + 'home', text: 'Services', active: top === 'home' || top === 'add-service' || inSvc },
      { href: accountBase + 'people', text: 'People', active: top === 'people' },
      { href: accountBase + 'organisation', text: 'Organisation', active: top === 'organisation' || top === 'trading-name' },
      { href: accountBase + 'your-details', text: 'Your details', active: top === 'your-details' || top === 'manage-details' }
    ]
    if (inSvc) {
      // Secondary navigation: the sections of this service. Each service lists its own.
      const waiting = acct.requests.filter((r) => r.kind !== 'Registration').length
      res.locals.secondaryNavigation = {
        label: def.name,
        items: def.sections.map((id) => ({
          href: here + id,
          text: SECTIONS[id].text + (id === 'requests' && waiting ? ' (' + waiting + ')' : ''),
          active: SECTIONS[id].pages.indexOf(section) !== -1
        }))
      }
    } else if (parts[0] === 'add-service') {
      res.locals.breadcrumbs = [home, parts[1] ? { text: 'Add a service', href: accountBase + 'add-service' } : { text: 'Add a service' }]
    }
    next()
  })

  router.get(root, (req, res) => res.redirect(accountBase + 'home'))

  router.get(root + '/state/:state', (req, res) => {
    const state = STATES.find((s) => s.id === req.params.state)
    if (state) { resetTo(req.session.data, state.id); delete req.session.data.svc11Other; delete req.session.data.svc11OtherAdd }
    // A service page does not exist when the account holds no service, so go to the account.
    const back = String(req.query.return || '')
    const ok = back.indexOf(accountBase) === 0 && !back.includes('//') && (!state || state.id !== 'no-services' || !back.includes(SERVICE.slug) || back.includes('/add-service/'))
    res.redirect(ok ? back : accountBase + 'home')
  })

  // --- The account ---------------------------------------------------------

  const flashOf = (d) => { const f = d.svc11Flash; delete d.svc11Flash; return f }

  router.get(root + '/home', (req, res) => res.render(VIEW_ROOT + '/home', { flash: flashOf(req.session.data) }))

  // --- Add a service -------------------------------------------------------
  // The account lists the services it does not hold. Adding one hands over to the service,
  // which reads the organisation record from the account, so it asks only what is new:
  //   details we hold -> approved person -> compliance scheme -> reporting year -> check -> confirmation

  // Batteries and Exporters use one generic hand-over: details we hold -> approved person ->
  // one question about the service -> check -> confirmation. The question is made up for the
  // prototype and stands in for what each service really asks.
  const OTHER = {
    batteries: {
      name: 'Batteries', description: 'Report the batteries your organisation puts on the market.',
      questionKey: 'Battery types', legend: 'Which types of battery do you put on the market?',
      options: ['Portable batteries', 'Industrial batteries', 'Electric vehicle batteries', 'Automotive batteries']
    },
    exporters: {
      name: 'Exporters', description: 'Register to export waste for recycling.',
      questionKey: 'Materials', legend: 'Which materials will you export?',
      options: ['Aluminium', 'Glass', 'Paper or board', 'Plastic', 'Steel', 'Wood']
    }
  }
  const sub = (name) => VIEW_ROOT + '/add/' + name
  const adding = (req) => req.session.data.svc11Add
  const add = root + '/add-service/' + SERVICE.slug

  // The services the account does not hold yet, to choose from.
  const availableServices = (acct) => {
    const available = []
    if (!acct.held) available.push({ slug: SERVICE.slug, name: SERVICE.name, href: accountBase + 'add-service/' + SERVICE.slug, description: 'Report the packaging your organisation supplies, and who is responsible for it.' })
    Object.keys(OTHER).filter((slug) => !acct.services.some((x) => x.slug === slug)).forEach((slug) => available.push({ slug, name: OTHER[slug].name, href: accountBase + 'add-service/' + slug, description: OTHER[slug].description }))
    return available
  }
  router.get(root + '/add-service', (req, res) => {
    res.render(VIEW_ROOT + '/add-service', { available: availableServices(res.locals.acct) })
  })
  router.post(root + '/add-service', (req, res) => {
    const available = availableServices(res.locals.acct)
    const chosen = available.find((x) => x.slug === req.body.service)
    if (!chosen) return res.render(VIEW_ROOT + '/add-service', { available, error: true })
    res.redirect(chosen.href)
  })


  // The confirmation comes after the service is held, so it sits before the guard below.
  router.get(add + '/confirmation', (req, res) => {
    if (!res.locals.acct.held) return res.redirect(accountBase + 'add-service')
    res.render(sub('confirmation'))
  })

  router.use(add, (req, res, next) => {
    if (res.locals.acct.held) return res.redirect(accountBase + 'home')
    next()
  })
  router.get(add, (req, res) => { req.session.data.svc11Add = {}; res.redirect(addBase + 'details') })

  router.get(add + '/details', (req, res) => res.render(sub('details')))

  router.get(add + '/approved', (req, res) => res.render(sub('approved'), { value: (adding(req) || {}).approved }))
  router.post(add + '/approved', (req, res) => {
    const choice = req.body.approved
    if (choice !== 'yes' && choice !== 'no') return res.render(sub('approved'), { error: true })
    const a = req.session.data.svc11Add = Object.assign(adding(req) || {}, { approved: choice })
    res.redirect(addBase + (choice === 'no' ? 'approved-person' : 'scheme'))
  })

  // Someone else is the approved person: choose them from the officers at Companies House,
  // then give their email so they can be invited. The signed-in person becomes a delegated person.
  router.get(add + '/approved-person', (req, res) => {
    if (!adding(req) || adding(req).approved !== 'no') return res.redirect(addBase + 'approved')
    res.render(sub('approved-person'), { officers: officersFor(req.session.data), value: adding(req).officerId })
  })
  router.post(add + '/approved-person', (req, res) => {
    const a = adding(req)
    if (!a || a.approved !== 'no') return res.redirect(addBase + 'approved')
    const officer = officersFor(req.session.data).find((o) => o.id === req.body.officer)
    if (!officer && req.body.officer !== 'other') return res.render(sub('approved-person'), { officers: officersFor(req.session.data), error: true })
    if (!officer) return res.redirect(addBase + 'approved-other')
    if (a.officerId !== officer.id) { delete a.email; delete a.telephone }
    Object.assign(a, { officerId: officer.id, officerName: officer.name, officerRole: officer.role })
    res.redirect(addBase + 'approved-details')
  })
  router.get(add + '/approved-other', (req, res) => res.render(sub('approved-other')))

  router.get(add + '/approved-details', (req, res) => {
    const a = adding(req)
    if (!a || !a.officerId) return res.redirect(addBase + 'approved-person')
    res.render(sub('approved-details'), { add: a, values: { email: a.email, telephone: a.telephone } })
  })
  router.post(add + '/approved-details', (req, res) => {
    const a = adding(req)
    if (!a || !a.officerId) return res.redirect(addBase + 'approved-person')
    const email = (req.body.email || '').trim()
    const telephone = (req.body.telephone || '').trim()
    const errors = {}
    if (!email) errors.email = 'Enter an email address'
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter an email address in the correct format, like name@example.com'
    else if (email.toLowerCase() === ME.email.toLowerCase()) errors.email = 'Enter their email address, not yours'
    if (Object.keys(errors).length) return res.render(sub('approved-details'), { add: a, error: true, errors, values: { email, telephone } })
    Object.assign(a, { email, telephone })
    res.redirect(addBase + 'scheme')
  })

  router.get(add + '/scheme', (req, res) => {
    if (!adding(req) || !adding(req).approved) return res.redirect(addBase + 'approved')
    res.render(sub('scheme'), { schemes: SCHEMES, current: adding(req).scheme, add: adding(req) })
  })
  router.post(add + '/scheme', (req, res) => {
    if (!adding(req)) return res.redirect(addBase + 'approved')
    if (SCHEMES.indexOf(req.body.scheme) === -1) return res.render(sub('scheme'), { schemes: SCHEMES, current: '', error: true, add: adding(req) })
    adding(req).scheme = req.body.scheme
    res.redirect(addBase + 'year')
  })

  router.get(add + '/year', (req, res) => {
    if (!adding(req) || !adding(req).scheme) return res.redirect(addBase + 'scheme')
    res.render(sub('year'), { years: YEARS, add: adding(req) })
  })
  router.post(add + '/year', (req, res) => {
    const a = adding(req)
    if (!a || !a.scheme) return res.redirect(addBase + 'scheme')
    if (YEARS.indexOf(req.body.year) === -1) return res.render(sub('year'), { years: YEARS, add: a, error: true })
    a.year = req.body.year
    res.redirect(addBase + 'check')
  })

  router.get(add + '/check', (req, res) => {
    const a = adding(req)
    if (!a || !a.year) return res.redirect(addBase + 'year')
    res.render(sub('check'), { add: a })
  })
  router.post(add + '/check', (req, res) => {
    const d = req.session.data
    const a = adding(req)
    if (!a || !a.year) return res.redirect(addBase + 'year')
    // Submitting the registration: the account now holds the service, with the regulator.
    const before = d.svc11People
    if (a.approved === 'no') {
      const officer = LARGE_OFFICERS.find((o) => o.id === a.officerId)
      resetTo(d, 'awaiting-approved-person', Object.assign({}, officer, { email: a.email, telephone: a.telephone }))
      // The invitation goes out now, so it is dated today.
      d.svc11People[1].invitedOn = formatDate(new Date())
    } else {
      resetTo(d, 'awaiting-regulator')
    }
    d.svc11People = keepOtherServices(before, d.svc11People)
    d.svc11Scheme = { name: a.scheme, year: a.year }
    d.svc11SubmittedOn = formatDate(new Date())
    d.svc11StatusBanner = false
    res.redirect(addBase + 'confirmation')
  })

  // --- Batteries and Exporters: the generic hand-over ---------------------------

  const oadd = root + '/add-service/:slug'
  const odir = (req) => accountBase + 'add-service/' + req.params.slug + '/'
  const osub = (name) => VIEW_ROOT + '/add-other/' + name
  const oHeld = (req) => (req.session.data.svc11Other || {})[req.params.slug]
  const oAdding = (req) => { const a = req.session.data.svc11OtherAdd; return a && a.slug === req.params.slug ? a : undefined }

  router.use(oadd, (req, res, next) => {
    const other = OTHER[req.params.slug]
    if (!other) return next()
    res.locals.service = Object.assign({ slug: req.params.slug }, other)
    res.locals.ob = odir(req)
    // Once held, only the confirmation is reachable.
    if (oHeld(req) && req.path !== '/confirmation') return res.redirect(accountBase + 'home')
    next()
  })
  router.get(oadd, (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    req.session.data.svc11OtherAdd = { slug: req.params.slug }
    res.redirect(odir(req) + 'details')
  })
  router.get(oadd + '/details', (req, res, next) => OTHER[req.params.slug] ? res.render(osub('details')) : next())

  router.get(oadd + '/approved', (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    if (!oAdding(req)) return res.redirect(odir(req))
    res.render(osub('approved'), { value: oAdding(req).approved })
  })
  router.post(oadd + '/approved', (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    const a = oAdding(req)
    if (!a) return res.redirect(odir(req))
    if (req.body.approved !== 'yes' && req.body.approved !== 'no') return res.render(osub('approved'), { error: true })
    a.approved = req.body.approved
    res.redirect(odir(req) + (a.approved === 'no' ? 'approved-person' : 'question'))
  })

  router.get(oadd + '/approved-person', (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    const a = oAdding(req)
    if (!a || a.approved !== 'no') return res.redirect(odir(req) + 'approved')
    res.render(osub('approved-person'), { officers: officersFor(req.session.data), values: { officer: a.officerId, email: a.email } })
  })
  router.post(oadd + '/approved-person', (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    const a = oAdding(req)
    if (!a || a.approved !== 'no') return res.redirect(odir(req) + 'approved')
    const officer = officersFor(req.session.data).find((o) => o.id === req.body.officer)
    const email = (req.body.email || '').trim()
    const errors = {}
    if (!officer) errors.officer = 'Select the approved person'
    if (!email) errors.email = 'Enter their email address'
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter an email address in the correct format, like name@example.com'
    else if (email.toLowerCase() === ME.email.toLowerCase()) errors.email = 'Enter their email address, not yours'
    if (Object.keys(errors).length) return res.render(osub('approved-person'), { officers: officersFor(req.session.data), errors, values: { officer: req.body.officer, email } })
    Object.assign(a, { officerId: officer.id, officerName: officer.name, email })
    res.redirect(odir(req) + 'question')
  })

  router.get(oadd + '/question', (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    if (!oAdding(req) || !oAdding(req).approved) return res.redirect(odir(req) + 'approved')
    res.render(osub('question'), { add: oAdding(req) })
  })
  router.post(oadd + '/question', (req, res, next) => {
    const other = OTHER[req.params.slug]
    if (!other) return next()
    const a = oAdding(req)
    if (!a) return res.redirect(odir(req))
    const picked = [].concat(req.body.answer || []).filter((v) => other.options.indexOf(v) !== -1)
    if (!picked.length) return res.render(osub('question'), { add: a, error: true })
    a.answer = other.options.filter((o) => picked.indexOf(o) !== -1)
    res.redirect(odir(req) + 'check')
  })

  router.get(oadd + '/check', (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    const a = oAdding(req)
    if (!a || !a.answer) return res.redirect(odir(req) + 'question')
    res.render(osub('check'), { add: a })
  })
  router.post(oadd + '/check', (req, res, next) => {
    const other = OTHER[req.params.slug]
    if (!other) return next()
    const d = req.session.data
    const a = oAdding(req)
    if (!a || !a.answer) return res.redirect(odir(req) + 'question')
    const someoneElse = a.approved === 'no'
    const slug = req.params.slug
    const def = SERVICES.find((x) => x.slug === slug)
    const today = formatDate(new Date())
    d.svc11Other = d.svc11Other || {}
    d.svc11Other[slug] = {
      name: other.name,
      status: someoneElse ? 'approved-person' : 'regulator',
      questionKey: other.questionKey,
      answer: a.answer,
      submittedOn: today,
      decisionBy: decisionBy(new Date())
    }
    // Priya is the approved person, or a delegated person while the approved person is invited.
    const priya = d.svc11People.find((x) => x.you)
    priya.roles[def.id] = someoneElse ? 'delegate' : 'approved'
    priya.statuses = Object.assign({}, priya.statuses, { [def.id]: someoneElse ? 'active' : 'awaiting-regulator' })
    if (someoneElse) {
      let officer = d.svc11People.find((x) => x.id === a.officerId)
      if (!officer) {
        officer = officerPerson(LARGE_OFFICERS.find((o) => o.id === a.officerId), today, def)
        officer.email = a.email
        d.svc11People.push(officer)
      }
      officer.roles[def.id] = 'approved'
      officer.statuses = Object.assign({}, officer.statuses, { [def.id]: 'invited' })
      officer.invitedOn = today
    }
    d.svc11StatusBanner = false
    delete d.svc11OtherAdd
    res.redirect(odir(req) + 'confirmation')
  })
  router.get(oadd + '/confirmation', (req, res, next) => {
    if (!OTHER[req.params.slug]) return next()
    if (!oHeld(req)) return res.redirect(accountBase + 'add-service')
    res.render(osub('confirmation'), { held: oHeld(req) })
  })

  // --- Organisation and Your details: the account, not a service ---------------

  router.get(root + '/organisation', (req, res) => res.render(VIEW_ROOT + '/organisation', { flash: flashOf(req.session.data) }))
  router.get(root + '/trading-name', (req, res) => res.render(VIEW_ROOT + '/trading-name', { current: req.session.data.svc11TradingName }))
  router.post(root + '/trading-name', (req, res) => {
    // Optional: leaving it empty clears the trading name.
    const value = (req.body.tradingName || '').trim()
    if (value) req.session.data.svc11TradingName = value
    else delete req.session.data.svc11TradingName
    req.session.data.svc11Flash = { text: 'Additional organisation details updated' }
    res.redirect(accountBase + 'organisation')
  })

  router.get(root + '/your-details', (req, res) => res.render(VIEW_ROOT + '/your-details', { flash: flashOf(req.session.data) }))
  router.get(root + '/manage-details', (req, res) => {
    const me = res.locals.acct.me
    const parts = (me.name || '').split(' ')
    const values = { firstName: me.firstName || parts[0], lastName: me.lastName || parts.slice(1).join(' '), email: me.email, telephone: me.telephone, jobTitle: me.jobTitle }
    res.render(VIEW_ROOT + '/manage-details', { values })
  })
  router.post(root + '/manage-details', (req, res) => {
    const d = req.session.data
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
    const name = values.firstName + ' ' + values.lastName
    Object.assign(d.svc11Me, values, { name })
    // One set of users: the same person appears in every service, so the change shows there too.
    const me = d.svc11People.find((p) => p.you)
    if (me) Object.assign(me, { name, email: values.email, telephone: values.telephone, jobTitle: values.jobTitle })
    d.svc11Flash = { text: 'Your details updated' }
    res.redirect(accountBase + 'your-details')
  })

  // --- People: everyone on the account, across every service ------------------
  // One list. A person is added here first, from Companies House or by hand, and then given a
  // role in each service they work in. Roles belong to the service pages.

  const pdir = accountBase + 'people'
  const psub = (name) => VIEW_ROOT + '/people/' + name
  const pAdding = (req) => req.session.data.svc11PeopleAdd
  const globalStatus = (p) => (p.status === 'invited' ? 'invited' : 'active')

  // What a person does in each service the account holds.
  const servicesOf = (d, p) => SERVICES.filter((sd) => serviceInfo(d, sd).held && p.roles[sd.id])
    .map((sd) => ({ slug: sd.slug, name: sd.name, role: ROLES[p.roles[sd.id]].label, status: (p.statuses && p.statuses[sd.id]) || p.status }))
  const decorate = (d, p) => Object.assign({}, p, { accountStatus: globalStatus(p), services: servicesOf(d, p) })

  router.get(pdir, (req, res) => {
    const d = req.session.data
    const everyone = d.svc11People.map((p) => decorate(d, p))
    res.render(psub('list'), { everyone, flash: flashOf(d) })
  })

  const availableCh = (d) => officersFor(d).filter((o) => !d.svc11People.some((p) => p.id === o.id))

  router.get(pdir + '/add', (req, res) => {
    const d = req.session.data
    d.svc11PeopleAdd = d.svc11PeopleAdd || {}
    res.render(psub('add'), { officers: availableCh(d), value: d.svc11PeopleAdd.officerId ? 'listed' : (d.svc11PeopleAdd.other ? 'other' : ''), officerId: d.svc11PeopleAdd.officerId })
  })
  router.post(pdir + '/add', (req, res) => {
    const d = req.session.data
    // The first option reveals a search of the Companies House list; the second is anyone else.
    const who = req.body.who
    const choice = who === 'listed' ? req.body.officer : who
    const officer = availableCh(d).find((o) => o.id === choice)
    if (who !== 'other' && !officer) return res.render(psub('add'), { officers: availableCh(d), error: who === 'listed' ? 'officer' : 'who', value: who === 'listed' ? 'listed' : '' })
    // Changing who is being added starts the details again.
    const previous = d.svc11PeopleAdd || {}
    const same = officer ? previous.officerId === officer.id : previous.other
    d.svc11PeopleAdd = same ? previous : (officer ? { officerId: officer.id, name: officer.name, companiesHouseRole: officer.role } : { other: true })
    res.redirect(pdir + '/add/details')
  })

  router.get(pdir + '/add/details', (req, res) => {
    const a = pAdding(req)
    if (!a || !(a.officerId || a.other)) return res.redirect(pdir + '/add')
    res.render(psub('add-details'), { member: a, values: a })
  })
  router.post(pdir + '/add/details', (req, res) => {
    const d = req.session.data
    const a = pAdding(req)
    if (!a || !(a.officerId || a.other)) return res.redirect(pdir + '/add')
    const v = {}
    ;['firstName', 'lastName', 'email', 'telephone', 'jobTitle'].forEach((k) => { v[k] = (req.body[k] || '').trim() })
    const errors = {}
    if (a.other) {
      if (!v.firstName) errors.firstName = 'Enter their first name'
      if (!v.lastName) errors.lastName = 'Enter their last name'
      if (!v.jobTitle) errors.jobTitle = 'Enter their role in the organisation'
    }
    if (!v.email) errors.email = 'Enter an email address'
    else if (!/^\S+@\S+\.\S+$/.test(v.email)) errors.email = 'Enter an email address in the correct format, like name@example.com'
    else if (d.svc11People.some((x) => (x.email || '').toLowerCase() === v.email.toLowerCase())) errors.email = 'This person is already on the account'
    if (Object.keys(errors).length) return res.render(psub('add-details'), { member: a, errors, values: Object.assign({}, a, v) })
    Object.assign(a, v)
    if (a.other) a.name = v.firstName + ' ' + v.lastName
    res.redirect(pdir + (heldServices(d).length ? '/add/services' : '/add/check'))
  })

  // Which of the services the account already holds to add them to, and what they will do in
  // each. Approved person is only offered to someone listed at Companies House, and the
  // regulator still has to approve them.
  const heldServices = (d) => SERVICES.filter((sd) => serviceInfo(d, sd).held)
  const addRoles = (a) => (a.officerId ? ['approved'] : []).concat(['delegate', 'team'])
  const roleOptions = (a) => addRoles(a).map((id) => ({ id, label: ROLES[id].label, hint: ROLES[id].hint }))
  const chosenServices = (d, a) => heldServices(d).filter((sd) => a.addTo && a.addTo[sd.slug])
    .map((sd) => ({ name: sd.name, role: ROLES[a.addTo[sd.slug]].label, approved: a.addTo[sd.slug] === 'approved' }))

  router.get(pdir + '/add/services', (req, res) => {
    const d = req.session.data
    const a = pAdding(req)
    if (!a || !a.email) return res.redirect(pdir + '/add')
    if (!heldServices(d).length) return res.redirect(pdir + '/add/check')
    res.render(psub('add-services'), { member: a, held: heldServices(d), roles: roleOptions(a), values: a.addTo, skipped: a.addServicesAnswered && !Object.keys(a.addTo || {}).length })
  })
  router.post(pdir + '/add/services', (req, res) => {
    const d = req.session.data
    const a = pAdding(req)
    if (!a || !a.email) return res.redirect(pdir + '/add')
    const held = heldServices(d)
    const ticked = [].concat(req.body.services || []).filter((x) => x !== 'none')
    const skip = [].concat(req.body.services || []).includes('none')
    const addTo = {}
    const errors = {}
    if (!skip) {
      held.filter((sd) => ticked.includes(sd.slug)).forEach((sd) => {
        const role = req.body['role-' + sd.slug]
        if (addRoles(a).includes(role)) addTo[sd.slug] = role
        else errors['role-' + sd.slug] = 'Select what they will do in ' + sd.name
      })
      if (!ticked.length) errors.services = 'Select a service, or select that you do not want to add them to a service yet'
    }
    if (Object.keys(errors).length) {
      const checked = {}
      ticked.forEach((slug) => { checked[slug] = req.body['role-' + slug] })
      return res.render(psub('add-services'), { member: a, held, roles: roleOptions(a), errors, values: checked, ticked })
    }
    a.addTo = addTo
    a.addServicesAnswered = true
    res.redirect(pdir + '/add/check')
  })

  router.get(pdir + '/add/check', (req, res) => {
    const d = req.session.data
    const a = pAdding(req)
    if (!a || !a.email) return res.redirect(pdir + '/add')
    res.render(psub('add-check'), { member: a, chosen: chosenServices(d, a), hasHeld: heldServices(d).length > 0 })
  })
  router.post(pdir + '/add/check', (req, res) => {
    const d = req.session.data
    const a = pAdding(req)
    if (!a || !a.email) return res.redirect(pdir + '/add')
    d.svc11People.push({
      id: a.officerId || ('p' + Date.now()),
      name: a.name,
      email: a.email,
      telephone: a.telephone,
      jobTitle: a.other ? a.jobTitle : undefined,
      companiesHouseRole: a.companiesHouseRole,
      onCompaniesHouse: !!a.officerId,
      // a.addTo is keyed by service slug; a person's roles are keyed by service id.
      roles: Object.keys(a.addTo || {}).reduce((o, slug) => Object.assign(o, { [SERVICES.find((sd) => sd.slug === slug).id]: a.addTo[slug] }), {}),
      statuses: Object.keys(a.addTo || {}).reduce((o, slug) => Object.assign(o, { [SERVICES.find((sd) => sd.slug === slug).id]: 'invited' }), {}),
      status: 'invited',
      invitedOn: formatDate(new Date()),
      global: true
    })
    d.svc11Flash = { text: 'Invitation sent to ' + nameAndEmail(a.name, a.email) }
    delete d.svc11PeopleAdd
    res.redirect(pdir)
  })

  const pFind = (req) => { const d = req.session.data; const p = d.svc11People.find((x) => x.id === req.params.id); return p && decorate(d, p) }

  router.get(pdir + '/:id', (req, res, next) => {
    const p = pFind(req)
    if (!p) return next()
    res.render(psub('person'), { p, flash: flashOf(req.session.data) })
  })
  router.get(pdir + '/:id/resend', (req, res, next) => {
    const p = pFind(req)
    if (!p || p.accountStatus !== 'invited') return next()
    const raw = req.session.data.svc11People.find((x) => x.id === p.id)
    raw.invitedOn = formatDate(new Date())
    req.session.data.svc11Flash = { text: 'Invitation sent to ' + nameAndEmail(p.name, p.email) }
    res.redirect(pdir + '/' + p.id)
  })
  // Taking someone off the account. A service must keep one approved person, so the only
  // approved person in any service cannot be removed until another is added.
  const soleApprovedIn = (d, p) => SERVICES.filter((sd) => serviceInfo(d, sd).held && p.roles[sd.id] === 'approved' &&
    inService(d, sd).filter((x) => x.role === 'approved').length === 1).map((sd) => sd.name)
  router.get(pdir + '/:id/remove', (req, res, next) => {
    const p = pFind(req)
    if (!p || p.you) return next()
    res.render(psub('remove'), { p, blockedBy: soleApprovedIn(req.session.data, p) })
  })
  router.post(pdir + '/:id/remove', (req, res, next) => {
    const d = req.session.data
    const p = pFind(req)
    if (!p || p.you) return next()
    if (soleApprovedIn(d, p).length) return res.redirect(pdir + '/' + p.id + '/remove')
    d.svc11People = d.svc11People.filter((x) => x.id !== p.id)
    d.svc11Flash = { text: label(p) + ' has been removed from the account' }
    res.redirect(pdir)
  })

  const mountService = (SERVICE) => {
    const svc11Base = accountBase + SERVICE.slug + '/'
    const svc = svc11Base.replace(/\/$/, '')

    // --- A service: only if the account holds it -------------------------------

    router.use(svc, (req, res, next) => {
      if (!res.locals.acct.held) return res.redirect(accountBase + 'home')
      next()
    })
    router.get(svc, (req, res) => res.redirect(svc11Base + 'overview'))

    router.get(svc + '/overview', (req, res) => {
      const d = req.session.data
      const showStatusBanner = !!d.svc11StatusBanner
      d.svc11StatusBanner = false
      res.render(VIEW_ROOT + '/service/overview', { flash: flashOf(d), showStatusBanner })
    })
    router.get(svc + '/people', (req, res) => res.render(VIEW_ROOT + '/service/people', { flash: flashOf(req.session.data) }))
    router.get(svc + '/requests', (req, res) => res.render(VIEW_ROOT + '/service/requests', { flash: flashOf(req.session.data) }))

    if (SERVICE.id === 'rpd') {
      // --- Compliance scheme: change the scheme, then the reporting year ---------

      const schemeChange = (req) => req.session.data.svc11SchemeChange

      router.get(svc + '/scheme', (req, res) => {
        const d = req.session.data
        if (res.locals.acct.schemeRequest) return res.redirect(svc11Base + 'compliance-scheme')
        d.svc11SchemeChange = { name: d.svc11Scheme.name }
        res.render(VIEW_ROOT + '/service/scheme', { schemes: SCHEMES, current: d.svc11Scheme.name })
      })
      router.post(svc + '/scheme', (req, res) => {
        const c = schemeChange(req)
        if (!c) return res.redirect(svc11Base + 'scheme')
        if (SCHEMES.indexOf(req.body.scheme) === -1) return res.render(VIEW_ROOT + '/service/scheme', { schemes: SCHEMES, current: '', error: true })
        c.name = req.body.scheme
        res.redirect(svc11Base + 'scheme-year')
      })
      router.get(svc + '/scheme-year', (req, res) => {
        const c = schemeChange(req)
        if (!c) return res.redirect(svc11Base + 'scheme')
        res.render(VIEW_ROOT + '/service/scheme-year', { years: YEARS, change: c })
      })
      router.post(svc + '/scheme-year', (req, res) => {
        const d = req.session.data
        const c = schemeChange(req)
        if (!c) return res.redirect(svc11Base + 'scheme')
        if (YEARS.indexOf(req.body.year) === -1) return res.render(VIEW_ROOT + '/service/scheme-year', { years: YEARS, change: c, error: true })
        c.year = req.body.year
        res.redirect(svc11Base + 'scheme-check')
      })

      router.get(svc + '/scheme-check', (req, res) => {
        const c = schemeChange(req)
        if (!c || !c.year) return res.redirect(svc11Base + 'scheme')
        res.render(VIEW_ROOT + '/service/scheme-check', { change: c })
      })
      router.post(svc + '/scheme-check', (req, res) => {
        const d = req.session.data
        const c = schemeChange(req)
        if (!c || !c.year) return res.redirect(svc11Base + 'scheme')
        if (res.locals.acct.approved) {
          // The regulator has to approve it; the current scheme stays until they do.
          d.svc11SchemeRequest = { name: c.name, year: c.year }
          d.svc11Flash = { text: 'Your compliance scheme change has been sent to the ' + ORG.regulator }
        } else {
          // Still part of the registration, so it is changed in place.
          d.svc11Scheme = { name: c.name, year: c.year }
          d.svc11Flash = { text: 'Compliance scheme changed to ' + c.name + ', reporting from ' + c.year }
        }
        delete d.svc11SchemeChange
        res.redirect(svc11Base + 'compliance-scheme')
      })

      router.get(svc + '/compliance-scheme', (req, res) => res.render(VIEW_ROOT + '/service/compliance-scheme', { flash: flashOf(req.session.data) }))

      // Withdraw a change that is with the regulator.
      router.get(svc + '/requests/withdraw-scheme', (req, res) => {
        const d = req.session.data
        if (d.svc11SchemeRequest) {
          delete d.svc11SchemeRequest
          d.svc11Flash = { text: 'You withdrew your compliance scheme change' }
        }
        res.redirect(svc11Base + 'requests')
      })

      // Prototype control: the regulator approves the change.
      router.get(svc + '/requests/approve-scheme', (req, res) => {
        const d = req.session.data
        if (d.svc11SchemeRequest) {
          d.svc11Scheme = d.svc11SchemeRequest
          delete d.svc11SchemeRequest
          d.svc11Flash = { text: 'The ' + ORG.regulator + ' approved your compliance scheme change to ' + d.svc11Scheme.name }
        }
        res.redirect(svc11Base + 'compliance-scheme')
      })
    }

    // --- People: adding someone ---------------------------------------------
    // role -> (approved person: choose from Companies House) -> details -> check

    const pending = (req) => req.session.data.svc11Pending
    const page = (name) => VIEW_ROOT + '/service/' + name

    router.get(svc + '/add-role', (req, res) => res.render(page('add-role'), {}))
    router.post(svc + '/add-role', (req, res) => {
      const role = req.body.role
      if (!ROLES[role]) return res.render(page('add-role'), { error: true })
      req.session.data.svc11Pending = { role }
      // Someone already on the account does not need adding again, so offer them first.
      res.redirect(svc11Base + (onAccount(req.session.data, role).length ? 'add-who' : (role === 'approved' ? 'add-approved' : 'add-details')))
    })

    // People on the account without a role here. An approved person must be listed at
    // Companies House, so only those people are offered for that role.
    const onAccount = (d, role) => d.svc11People.filter((x) => !x.roles[SERVICE.id] && (role !== 'approved' || x.companiesHouseRole))

    router.get(svc + '/add-who', (req, res) => {
      const p = pending(req)
      if (!p || p.promoteId) return res.redirect(svc11Base + 'add-role')
      res.render(page('add-who'), { member: p, people: onAccount(req.session.data, p.role), value: p.personId })
    })
    router.post(svc + '/add-who', (req, res) => {
      const d = req.session.data
      const p = pending(req)
      if (!p || p.promoteId) return res.redirect(svc11Base + 'add-role')
      const people = onAccount(d, p.role)
      const chosen = people.find((x) => x.id === req.body.who)
      if (!chosen && req.body.who !== 'new') return res.render(page('add-who'), { member: p, people, error: true })
      if (chosen) {
        // Keep only the role, then record who: they are already on the account.
        d.svc11Pending = { role: p.role, personId: chosen.id }
        return res.redirect(svc11Base + 'add-check')
      }
      delete p.personId
      res.redirect(svc11Base + (p.role === 'approved' ? 'add-approved' : 'add-details'))
    })

    // Making a delegated person or team member an approved person goes through the same
    // journey as adding one, because the regulator has to approve them.
    router.get(svc + '/person/:id/make-approved', (req, res, next) => {
      const p = inService(req.session.data, SERVICE).find((x) => x.id === req.params.id)
      if (!p || p.role === 'approved' || p.you) return next()
      req.session.data.svc11Pending = { role: 'approved', promoteId: p.id, email: p.email, telephone: p.telephone }
      res.redirect(svc11Base + 'add-approved')
    })

    const availableOfficers = (d) => officersFor(d).filter((o) => !d.svc11People.some((p) => p.id === o.id))

    router.get(svc + '/add-approved', (req, res) => {
      if (!pending(req) || pending(req).role !== 'approved') return res.redirect(svc11Base + 'add-role')
      res.render(page('add-approved'), { officers: availableOfficers(req.session.data) })
    })
    router.post(svc + '/add-approved', (req, res) => {
      const p = pending(req)
      if (!p || p.role !== 'approved') return res.redirect(svc11Base + 'add-role')
      const officers = availableOfficers(req.session.data)
      const choice = req.body.officer
      const officer = officers.find((o) => o.id === choice)
      if (!officer && choice !== 'other') return res.render(page('add-approved'), { officers, error: true })
      if (officer) {
        p.officerId = officer.id
        p.name = officer.name
        p.companiesHouseRole = officer.role
      } else {
        delete p.officerId
        p.other = true
      }
      res.redirect(svc11Base + (officer ? 'add-details' : 'add-approved-other'))
    })

    router.get(svc + '/add-approved-other', (req, res) => {
      if (!pending(req) || !pending(req).other) return res.redirect(svc11Base + 'add-approved')
      res.render(page('add-approved-other'), {})
    })

    router.get(svc + '/add-details', (req, res) => {
      const p = pending(req)
      if (!p) return res.redirect(svc11Base + 'add-role')
      res.render(page('add-details'), { member: p, values: { firstName: p.firstName, lastName: p.lastName, email: p.email, telephone: p.telephone, jobTitle: p.jobTitle } })
    })
    router.post(svc + '/add-details', (req, res) => {
      const p = pending(req)
      if (!p) return res.redirect(svc11Base + 'add-role')
      const email = (req.body.email || '').trim()
      const firstName = (req.body.firstName || '').trim()
      const lastName = (req.body.lastName || '').trim()
      const telephone = (req.body.telephone || '').trim()
      const jobTitle = (req.body.jobTitle || '').trim()
      const errors = {}
      if (p.role !== 'approved' && !firstName) errors.firstName = 'Enter their first name'
      if (p.role !== 'approved' && !lastName) errors.lastName = 'Enter their last name'
      if (p.role !== 'approved' && !jobTitle) errors.jobTitle = 'Enter their role in the organisation'
      if (!email) errors.email = 'Enter an email address'
      else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter an email address in the correct format, like name@example.com'
      else if (res.locals.acct.people.some((x) => x.id !== p.promoteId && x.email.toLowerCase() === email.toLowerCase())) errors.email = 'This person already has a role in ' + SERVICE.name
      if (Object.keys(errors).length) {
        return res.render(page('add-details'), { member: p, error: true, errors, values: { firstName, lastName, email, telephone, jobTitle } })
      }
      p.email = email
      p.firstName = firstName
      p.lastName = lastName
      p.nameEntered = [firstName, lastName].filter(Boolean).join(' ')
      p.telephone = telephone
      if (p.role !== 'approved') p.jobTitle = jobTitle
      res.redirect(svc11Base + 'add-check')
    })

    router.get(svc + '/add-check', (req, res) => {
      const d = req.session.data
      const p = pending(req)
      if (p && p.personId) {
        const person = d.svc11People.find((x) => x.id === p.personId)
        if (!person) return res.redirect(svc11Base + 'add-role')
        return res.render(page('add-check'), { member: p, person })
      }
      if (!p || !p.email) return res.redirect(svc11Base + 'add-role')
      res.render(page('add-check'), { member: p })
    })
    router.post(svc + '/add-check', (req, res) => {
      const d = req.session.data
      const p = pending(req)
      if (p && p.personId) {
        // Already on the account: they get a role here. Someone who has not accepted the
        // account yet stays invited; an approved person still needs the regulator.
        const person = d.svc11People.find((x) => x.id === p.personId)
        if (!person) return res.redirect(svc11Base + 'add-role')
        const status = person.status === 'invited' ? 'invited' : (p.role === 'approved' ? 'awaiting-regulator' : 'active')
        person.roles[SERVICE.id] = p.role
        person.statuses = Object.assign({}, person.statuses, { [SERVICE.id]: status })
        d.svc11Flash = { text: label(person) + ' now has the role of ' + ROLES[p.role].label.toLowerCase() + ' in ' + SERVICE.name }
        delete d.svc11Pending
        return res.redirect(svc11Base + 'people')
      }
      if (!p || !p.email) return res.redirect(svc11Base + 'add-role')
      if (p.promoteId) removeFromService(d, p.promoteId)
      const existing = d.svc11People.find((x) => x.id === p.officerId || x.email.toLowerCase() === p.email.toLowerCase())
      if (existing) {
        // Already on the account through another service: one person, one more role.
        existing.roles[SERVICE.id] = p.role
        existing.statuses = Object.assign({}, existing.statuses, { [SERVICE.id]: 'invited' })
        existing.invitedOn = formatDate(new Date())
      } else {
        d.svc11People.push({
          id: p.officerId || ('p' + Date.now()),
          name: p.role === 'approved' ? (p.name || '') : (p.nameEntered || ''),
          email: p.email,
          roles: { [SERVICE.id]: p.role },
          status: 'invited',
          invitedOn: formatDate(new Date()),
          companiesHouseRole: p.companiesHouseRole,
          jobTitle: p.jobTitle,
          telephone: p.telephone
        })
      }
      d.svc11Flash = { text: 'Invitation sent to ' + nameAndEmail(p.role === 'approved' ? p.name : p.nameEntered, p.email) }
      delete d.svc11Pending
      res.redirect(svc11Base + 'people')
    })

    // --- People: one person --------------------------------------------------

    const viewPerson = (req) => inService(req.session.data, SERVICE).find((p) => p.id === req.params.id)
    const rawPerson = (req) => req.session.data.svc11People.find((p) => p.id === req.params.id && p.roles[SERVICE.id])

    // Taking someone out of this service leaves any role they have in another. Someone with no
    // role anywhere, and no Admin role, is no longer on the account at all.
    function removeFromService (d, id) {
      const p = d.svc11People.find((x) => x.id === id)
      if (!p) return
      delete p.roles[SERVICE.id]
      if (!Object.keys(p.roles).length && !p.admin && !p.global) d.svc11People = d.svc11People.filter((x) => x !== p)
    }

    router.get(svc + '/person/:id', (req, res, next) => {
      const p = viewPerson(req)
      if (!p) return next()
      res.render(page('person'), { p, flash: flashOf(req.session.data) })
    })

    router.get(svc + '/person/:id/resend', (req, res, next) => {
      const p = rawPerson(req)
      if (!p || viewPerson(req).status !== 'invited') return next()
      p.invitedOn = formatDate(new Date())
      req.session.data.svc11Flash = { text: 'Invitation sent to ' + nameAndEmail(p.name, p.email) }
      res.redirect(svc11Base + (req.query.return === 'requests' ? 'requests' : 'person/' + p.id))
    })

    router.get(svc + '/person/:id/cancel-invitation', (req, res, next) => {
      const p = viewPerson(req)
      if (!p || p.status !== 'invited') return next()
      res.render(page('person-cancel-invitation'), { p })
    })
    router.post(svc + '/person/:id/cancel-invitation', (req, res, next) => {
      const p = viewPerson(req)
      if (!p || p.status !== 'invited') return next()
      removeFromService(req.session.data, p.id)
      req.session.data.svc11Flash = { text: 'Invitation to ' + nameAndEmail(p.name, p.email) + ' cancelled' }
      res.redirect(svc11Base + 'requests')
    })

    // Change someone's role in this service. The service must always keep one approved person.
    const roleChangeable = (req, p) => p && !p.you && (p.role !== 'approved' || res_approvedCount(req) > 1)
    const res_approvedCount = (req) => inService(req.session.data, SERVICE).filter((x) => x.role === 'approved').length
    router.get(svc + '/person/:id/role', (req, res, next) => {
      const p = viewPerson(req)
      if (!roleChangeable(req, p)) return next()
      res.render(page('person-role'), { p })
    })
    router.post(svc + '/person/:id/role', (req, res, next) => {
      const v = viewPerson(req)
      const p = rawPerson(req)
      if (!roleChangeable(req, v)) return next()
      const role = req.body.role
      if (role === 'keep') return res.redirect(svc11Base + 'person/' + p.id)
      if (role === 'approved') return res.redirect(svc11Base + 'person/' + p.id + '/make-approved')
      if ((role !== 'delegate' && role !== 'team') || role === v.role) return res.render(page('person-role'), { p: v, error: true })
      // From approved person: their Companies House role becomes their role in the organisation.
      if (v.role === 'approved') { p.jobTitle = p.companiesHouseRole; delete p.companiesHouseRole }
      p.roles[SERVICE.id] = role
      if (v.status === 'invited') {
        p.invitedOn = formatDate(new Date())
        req.session.data.svc11Flash = { text: 'New invitation sent to ' + nameAndEmail(p.name, p.email) }
      } else {
        req.session.data.svc11Flash = { text: 'Role updated for ' + label(p) }
      }
      res.redirect(svc11Base + 'person/' + p.id)
    })

    // Removing someone from the service. The only approved person cannot be removed.
    router.get(svc + '/person/:id/remove', (req, res, next) => {
      const p = viewPerson(req)
      if (!p || p.you) return next()
      const blocked = p.role === 'approved' && res.locals.acct.approvedPeople.filter((a) => a.id !== p.id).length === 0
      res.render(page('person-remove'), { p, blocked })
    })
    router.post(svc + '/person/:id/remove', (req, res, next) => {
      const p = viewPerson(req)
      if (!p || p.you) return next()
      if (p.role === 'approved' && res.locals.acct.approvedPeople.filter((a) => a.id !== p.id).length === 0) return res.redirect(svc11Base + 'person/' + p.id + '/remove')
      removeFromService(req.session.data, p.id)
      req.session.data.svc11Flash = { text: label(p) + ' has been removed from ' + SERVICE.name }
      res.redirect(svc11Base + 'people')
    })
  }
  SERVICES.forEach(mountService)
}
