/**
 * Manage Account - create account prototype (signed-out screens).
 *
 * Screens a user sees while creating an account, before they are signed in.
 *
 * Views: app/views/Manage Account/prototype/create-and-manage-account-1-1-0/
 *          start.html, _layout.html and defra-account/ sit at the top;
 *          every other page is in create-account/.
 * URLs:  /manage-account/create-and-manage-account-1-1-0/start
 *        /manage-account/create-and-manage-account-1-1-0/defra-account/<step>
 *        /manage-account/create-and-manage-account-1-1-0/create-account/<page>
 *
 * Any view in create-account/ is served without a route. Forms post back to their
 * own page unless branched below, as there are no further screens yet.
 */
const fs = require('fs')
const path = require('path')

const ID = 'create-and-manage-account-1-1-0'
const base = '/manage-account/' + ID + '/'
// Most pages live in the create-account/ sub-folder; start and defra-account/ stay at the top.
const PAGES = base + 'create-account/'
const VIEW_ROOT = 'Manage Account/prototype/' + ID
const VIEWS_DIR = path.join(__dirname, '..', 'views', VIEW_ROOT)
const PAGES_DIR = path.join(VIEWS_DIR, 'create-account')

// The pages built so far, for the built-pages list: every .html file except the
// list itself and _-prefixed partials. The title comes from the page's heading,
// so nothing needs maintaining by hand when a page is added.
//
// The list is numbered and those numbers are used to talk about the journey, so
// they have to stay put. File creation time is not reliable for that (editing a
// file with some tools replaces it), so the pages built so far are pinned here
// in the order they were built. A page not listed yet goes after them, oldest
// first - add it here once it has a number you want to keep.
const PAGE_ORDER = [
  'select-your-organisation-type',
  'you-do-not-need-to-create-an-account',
  'one-login',
  'sign-in',
  'create-an-account',
  'verification-code-email',
  'create-an-account-verify',
  'create-an-account-verified',
  'enter-your-email-address',
  'enter-verification-code',
  'create-account-password',
  'waste-organisation-tasks',
  'what-is-your-company-number',
  'companies-house-unavailable',
  'enter-your-organisation-details',
  'confirm-your-organisation-details',
  'what-is-your-trading-name',
  'what-is-your-business-address',
  'select-your-business-address',
  'where-in-the-uk-is-your-organisation-based',
  'are-you-a-partner-in-your-organisation',
  'their-details-and-role',
  'what-is-your-role-in-the-organisation-as-shown-on-companies-house',
  'you-must-be-an-approved-person-to-submit-your-organisations-details',
  'your-details-and-role-reg-ch',
  'you-must-tell-companies-house-about-any-changes-to-your-details',
  'your-details-and-role',
  'approved-person-added',
  'approved-person-added-loop',
  'do-you-want-to-nominate-a-delegate-or-compliance-scheme-for-your-organisation',
  'delegate-details-and-role',
  'delegate-person-added',
  'compliance-scheme-add',
  'compliance-scheme-confirm',
  'compliance-scheme-main-contact',
  'check-your-answers',
  'confirmation-success',
  'confirmation-success-delegate',
  'confirmation-success-approved-person',
  'confirmation-success-approved-person-delegate',
  'confirmation-success-non-approved-person',
  'confirmation-success-non-approved-person-delegate',
  'verification-email'
]

function listPages () {
  const rank = (name) => { const i = PAGE_ORDER.indexOf(name); return i === -1 ? PAGE_ORDER.length : i }
  // Everything in create-account/, plus the start page that sits above it.
  const inPages = fs.readdirSync(PAGES_DIR)
    .filter((f) => f.endsWith('.html') && f !== 'built-pages.html' && !f.startsWith('_'))
    .map((f) => ({ f, dir: PAGES_DIR, href: PAGES }))
  const files = inPages.concat([{ f: 'start.html', dir: VIEWS_DIR, href: base }])
  return files
    .map(({ f, dir, href }) => ({ f, dir, href, name: f.replace(/\.html$/, ''), born: fs.statSync(path.join(dir, f)).birthtimeMs }))
    .sort((a, b) => rank(a.name) - rank(b.name) || a.born - b.born)
    .map(({ f, dir, href, name }) => {
      const src = fs.readFileSync(path.join(dir, f), 'utf8')
      const match = src.match(/set heading\s*=\s*"([^"]*)"/) || src.match(/<title[^>]*>([^<]*)<\/title>/i)
      return { file: name, href: href + name, title: match ? match[1].trim() : name }
    })
}

// People on the Companies House record who can be an approved person. Shared by
// the page where the user picks themselves and the loop for adding others.
const PEOPLE = [
  'Bob Mould – Director',
  'Priya Nair – Director',
  'Callum Reid – Director',
  'Helen Okafor – Company Secretary',
  'Margaret Whitlock – Director and Company Secretary',
  'Tomasz Kowalski – Director'
]
// Compliance schemes on the public register, listed A to Z.
const SCHEME_NAMES = require('../data/compliance-schemes').slice().sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
const SCHEMES = SCHEME_NAMES.map((text) => ({ value: text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), text }))
// Biffpack is the example choice on the confirm page until one has been picked.
const DEFAULT_SCHEME = 'Biffpack'

// The summary page shows Bob as approved person 1 until the user has picked
// someone themselves.
const DEFAULT_APPROVED_PERSON = PEOPLE[0]

// Everyone already added as an approved person: the user's own pick plus any
// added through the loop.
const addedPeople = (data) => [data.nameAndRole || DEFAULT_APPROVED_PERSON].concat(data.approvedPeopleAdded || [])

// "Helen Okafor – Company Secretary" -> { firstName, lastName, role } as the
// approved person summary shows them. The role is kept as written, as Companies
// House capitalises it.
function parsePerson (nameAndRole) {
  const [name, role] = nameAndRole.split(' – ')
  const [firstName, ...rest] = name.split(' ')
  return { firstName, lastName: rest.join(' '), role }
}

// The example address for a person with none entered, in the same pattern as the
// default one: "Helen Okafor" -> helen-okafor@direct-producer.com.
const emailFor = (person) => (person.firstName + ' ' + person.lastName).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '@direct-producer.com'

// Everyone shown on the summary page: the user's own pick (or the default
// until they have made one), then each person added through the loop, with
// example contact details wherever none were entered.
function approvedPeople (data) {
  const first = parsePerson(data.nameAndRole || DEFAULT_APPROVED_PERSON)
  return [Object.assign(first, {
    email: data.email || 'bob-mould@direct-producer.com',
    telephone: data.telephone || '02222777777'
  })].concat(data.approvedPeopleRecords || [])
}

// The approved people a delegate can act for, by name: the user (or the person a
// non-approved user named) plus anyone added through the loop. Only asked when there
// is more than one.
function approversFor (data) {
  const loop = (data.approvedPeopleRecords || []).map((x) => (x.firstName + ' ' + x.lastName).trim())
  if (data.isPartner === 'no') {
    const named = [data.theirFirstName, data.theirLastName].filter(Boolean).join(' ') || 'Bill Mill'
    return [named].concat(loop)
  }
  return approvedPeople(data).map((x) => (x.firstName + ' ' + x.lastName).trim())
}

// Delegates entered so far, or an example so pages that list them are never empty.
const delegatesOrExample = (data) => (data.delegates || []).length ? data.delegates : [{
  firstName: 'Zoe', lastName: 'Zed', email: 'zoe@example.com', telephone: '06666777555', role: 'Waste reporting manager'
}]

// Approved people nominated by the user (those added through the loop), or an
// example so pages that list them are never empty.
const nominatedApprovedPeople = (data) => (data.approvedPeopleRecords || []).length ? data.approvedPeopleRecords : [{
  firstName: 'Bill', lastName: 'Mill', email: 'bill@example.com'
}]

// Which of the six confirmation pages to show, from what the user entered: an
// approved person (the default until they answer otherwise) or not, whether
// they nominated other approved people (the loop) and whether they nominated
// delegates. Someone who is not an approved person always names one, on
// their-details-and-role.
function confirmationPage (data) {
  const hasDelegate = (data.delegates || []).length > 0
  if (data.isPartner === 'no') return hasDelegate ? 'confirmation-success-non-approved-person-delegate' : 'confirmation-success-non-approved-person'
  const hasApprovedPerson = (data.approvedPeopleRecords || []).length > 0
  if (hasApprovedPerson && hasDelegate) return 'confirmation-success-approved-person-delegate'
  if (hasApprovedPerson) return 'confirmation-success-approved-person'
  return hasDelegate ? 'confirmation-success-delegate' : 'confirmation-success'
}

// Locals for the loop page: only people not yet added, and the next person's number.
const loopLocals = (data) => {
  const added = addedPeople(data)
  return { people: PEOPLE.filter((p) => added.indexOf(p) === -1), personNumber: added.length + 1 }
}

// The UK limited company journey is mostly linear: each of these pages goes
// straight on to the next. The pages that branch are routed individually below.
const NEXT = {
  'enter-your-email-address': 'verification-email',
  'enter-verification-code': 'create-account-password',
  'create-account-password': 'what-is-your-company-number',
  'what-is-your-company-number': 'confirm-your-organisation-details',
  'confirm-your-organisation-details': 'where-in-the-uk-is-your-organisation-based',
  'where-in-the-uk-is-your-organisation-based': 'your-details-and-role-reg-ch',
  'what-is-your-role-in-the-organisation-as-shown-on-companies-house': 'sign-in',
  'sign-in': 'what-is-your-company-number',
  'compliance-scheme-confirm': 'check-your-answers',
  'compliance-scheme-main-contact': 'check-your-answers'
}

// The Defra ID account steps after One Login, in order. The pages are in
// defra-account/ and are handed over to what-is-your-company-number at the end.
const DEFRA_ACCOUNT_STEPS = ['account-type', 'what-we-need', 'your-name', 'your-postcode', 'registered-with', 'company-number', 'confirm-company', 'check-answers', 'account-created']
const AFTER_DEFRA_ACCOUNT = PAGES + 'what-is-your-company-number'

module.exports = function (router) {
  // The enrolment journey: start, defra-account/ and create-account/ pages.
  // The other journeys under this prototype set their own tag.
  const enrolment = ['/start', '/defra-account', '/create-account']
  enrolment.forEach((sub) => {
    router.use('/manage-account/' + ID + sub, (req, res, next) => {
      res.locals.phaseTag = 'Enrolment Prototype'
      next()
    })
  })

  // Companies House is down: simulated by entering 99999999 or by ticking
  // "Company number look-up not available" on the start page, so the lookup
  // cannot run and the user is offered manual entry. Registered before NEXT
  // so it wins over the normal hand-on to confirm-your-organisation-details.
  router.post('/manage-account/' + ID + '/create-account/what-is-your-company-number', (req, res, next) => {
    if ((req.body.companyNumber || '').trim() !== '99999999' && !req.session.data.enrol11CompanyNumberDown) return next()
    res.redirect(PAGES + 'companies-house-unavailable')
  })

  // Manual entry: the name, then the address, then on to the nation question.
  router.post('/manage-account/' + ID + '/create-account/enter-your-organisation-details', (req, res) => {
    // The name is typed in only when Companies House could not supply it.
    req.session.data.orgNameSource = 'manual'
    res.redirect(PAGES + 'what-is-your-organisations-address')
  })

  // Confirming the Companies House details: an answer is needed. No means the
  // register itself is wrong, so the user is told to put it right with Companies House.
  router.post('/manage-account/' + ID + '/create-account/confirm-your-organisation-details', (req, res) => {
    if (!req.body.detailsCorrect) return res.render(VIEW_ROOT + '/create-account/confirm-your-organisation-details', { error: true })
    if (req.body.detailsCorrect === 'no') return res.redirect(PAGES + 'you-must-tell-companies-house-about-any-changes')
    delete req.session.data.orgAddressSource
    delete req.session.data.orgNameSource
    res.redirect(PAGES + NEXT['confirm-your-organisation-details'])
  })

  // Send verification code shows the email the user would receive; Create carries on.
  router.post('/manage-account/' + ID + '/create-account/create-an-account', (req, res) => {
    if (req.body.sendCode) return res.redirect(PAGES + 'verification-code-email')
    // Create goes nowhere yet: the page is only left through Send verification code.
    res.redirect(req.originalUrl)
  })

  // On the verify page, Verify code accepts any code and moves on, Send new
  // code shows the email again and Create carries on.
  router.post('/manage-account/' + ID + '/create-account/create-an-account-verify', (req, res) => {
    if (req.body.sendCode) return res.redirect(PAGES + 'verification-code-email')
    if (req.body.verifyCode) return res.redirect(PAGES + 'create-an-account-verified')
    // Create goes nowhere yet: stay on the page.
    res.redirect(req.originalUrl)
  })

  router.post('/manage-account/' + ID + '/create-account/create-an-account-verified', (req, res) => {
    res.redirect(PAGES + 'sign-in')
  })

  // With the details and role look-up switched off on the start page, skip the select and the
  // problem page and go straight to the typed version.
  router.post('/manage-account/' + ID + '/create-account/where-in-the-uk-is-your-organisation-based', (req, res, next) => {
    if (req.session.data.enrol11DetailsAndRoleDown) return res.redirect(PAGES + 'your-details-and-role')
    next()
  })

  // Someone who holds none of the approved person roles cannot submit the details.
  router.post('/manage-account/' + ID + '/create-account/what-is-your-role-in-the-organisation-as-shown-on-companies-house', (req, res, next) => {
    if (req.body && req.body.companiesHouseRole === 'none') return res.redirect(PAGES + 'you-must-be-an-approved-person-to-submit-your-organisations-details')
    next()
  })

  Object.keys(NEXT).forEach((page) => {
    router.post('/manage-account/' + ID + '/create-account/' + page, (req, res) => {
      // Asking for a new code stays on the page.
      if (req.body.sendNewCode) return res.redirect(req.originalUrl)
      res.redirect(PAGES + NEXT[page])
    })
  })

  // Defra ID account creation, stepped through one page at a time after One Login.
  // The page names are the files in defra-account/. Each step POSTs so what the
  // user types is kept for the later pages. Skip and the last step hand over to
  // the organisation questions.
  const stepUrl = (n) => base + 'defra-account/' + n
  const stepUrls = {}
  DEFRA_ACCOUNT_STEPS.forEach((n, i) => { stepUrls[n] = stepUrl(i + 1) })
  // Only a Companies House organisation has a number to enter and a company to
  // confirm. Anyone answering charity or neither skips both.
  const skipsCompanySteps = (req) => req.session.data['registered-with'] !== undefined &&
    req.session.data['registered-with'] !== 'companies-house'

  router.get('/manage-account/' + ID + '/defra-account/:step', (req, res) => {
    const total = DEFRA_ACCOUNT_STEPS.length
    let step = parseInt(req.params.step, 10)
    if (isNaN(step) || step < 1) step = 1
    if (step > total) return res.redirect(AFTER_DEFRA_ACCOUNT)
    const isLast = step === total
    const name = DEFRA_ACCOUNT_STEPS[step - 1]
    // Back follows the branch the user came forward through.
    let back = step === 1 ? PAGES + 'one-login' : stepUrl(step - 1)
    if (name === 'check-answers' && skipsCompanySteps(req)) back = stepUrls['registered-with']
    res.render(VIEW_ROOT + '/defra-account/' + name, {
      step,
      total,
      isLast,
      action: stepUrl(step),
      stepUrls,
      back,
      nextHref: isLast ? AFTER_DEFRA_ACCOUNT : stepUrl(step + 1),
      skipHref: AFTER_DEFRA_ACCOUNT
    })
  })

  router.post('/manage-account/' + ID + '/defra-account/:step', (req, res) => {
    const d = req.session.data
    let step = parseInt(req.params.step, 10)
    if (isNaN(step) || step < 1) step = 1
    const name = DEFRA_ACCOUNT_STEPS[step - 1]
    // Simulate the Companies House lookup: the number given resolves to a name and address.
    if (name === 'company-number') {
      d['org-name'] = 'Direct Producer Ltd'
      d['org-address'] = '123 Business Park\nUnit 4A\nReading\nBerkshire\nRG1 1AA'
    }
    if (name === 'registered-with' && skipsCompanySteps(req)) return res.redirect(stepUrls['check-answers'])
    if (step >= DEFRA_ACCOUNT_STEPS.length) return res.redirect(AFTER_DEFRA_ACCOUNT)
    res.redirect(stepUrl(step + 1))
  })

  // Start page: choose a journey.
  const ENROLMENT_START = PAGES + 'select-your-organisation-type'
  router.post('/manage-account/' + ID + '/start', (req, res) => {
    if (!req.body.journey) return res.render(VIEW_ROOT + '/start', { error: true })
    // Manage account: the chosen state skips the guide page and lands on the overview.
    if (req.body.journey === 'manage-account') {
      const state = req.body.manage11State
      // The kit adds a hidden "_unchecked" field to checkboxes, so the value can arrive as an
      // array. The choice is saved every time, as an unticked box sends nothing.
      req.session.data.manage11HideControls = [].concat(req.body.hideControls || []).includes('yes')
      if (!state) return res.render(VIEW_ROOT + '/start', { stateError: true })
      const home = base + 'manage-account/home'
      return res.redirect(base + 'manage-account/state/' + encodeURIComponent(state) + '?return=' + home)
    }
    // Services: the account as a list of services, signed in as the Admin who is the approved person.
    if (req.body.journey === 'services') {
      const state = req.body.svc11State
      // Saved every time, as an unticked box sends nothing.
      req.session.data.svc11LargeBoard = [].concat(req.body.svc11LargeBoard || []).includes('yes')
      req.session.data.svc11HideControls = [].concat(req.body.svc11HideControls || []).includes('yes')
      if (!state) return res.render(VIEW_ROOT + '/start', { svc11StateError: true })
      const home = base + 'services/home'
      return res.redirect(base + 'services/state/' + encodeURIComponent(state) + '?return=' + home)
    }
    // Enrolment: the look-ups the user can switch off to show what happens when they are down.
    // Saved every time, as an unticked box sends nothing.
    const unavailable = [].concat(req.body.enrol11Unavailable || [])
    req.session.data.enrol11CompanyNumberDown = unavailable.includes('companyNumber')
    req.session.data.enrol11DetailsAndRoleDown = unavailable.includes('detailsAndRole')
    req.session.data.enrol11PostcodeDown = unavailable.includes('postcode')
    // Profile creation: auto accept or manual entry. Nothing in the journey reads it yet.
    req.session.data.enrol11ProfileCreation = req.body.enrol11ProfileCreation || ''
    res.redirect(ENROLMENT_START)
  })

  // Charities are not affected by packaging EPR, so they are told they do not need an account.
  router.post('/manage-account/' + ID + '/create-account/select-your-organisation-type', (req, res) => {
    // Nothing is selected on first entry, so continuing without a choice is an error.
    if (!req.body.orgType) return res.render(VIEW_ROOT + '/create-account/select-your-organisation-type', { error: true })
    if (req.body.orgType === 'orgTypeCharity') return res.redirect(PAGES + 'you-do-not-need-to-create-an-account')
    // The UK limited company journey: the Companies House role comes first, then GOV.UK One Login.
    // The other types have no journey yet.
    if (req.body.orgType === 'orgTypeUKLtdCompaniesHouse') return res.redirect(PAGES + 'what-is-your-role-in-the-organisation-as-shown-on-companies-house')
    res.redirect(req.originalUrl)
  })

  // The organisation's address, in two states on one page: a postcode first, then
  // a choice of the addresses found for it. Two addresses come back whatever is
  // entered, as this is a prototype.
  const ORG_ADDRESS = '/create-account/what-is-your-organisations-address'
  const orgAddressLocals = (d) => {
    const postcode = (d.orgPostcode || '').trim().toUpperCase() || 'RG40 3GZ'
    return {
      found: true,
      postcode,
      addresses: ['Unit 4A, 123 Business Park, Reading, Berkshire, ' + postcode, 'Riverside House, Business Park, Reading, Berkshire, ' + postcode]
    }
  }
  router.get('/manage-account/' + ID + ORG_ADDRESS, (req, res) => {
    // Post code look-up switched off on the start page: skip the search and go straight
    // to typing the address in.
    if (req.session.data.enrol11PostcodeDown) return res.redirect(PAGES + 'address-entry')
    res.render(VIEW_ROOT + ORG_ADDRESS, req.query.found === '1' ? orgAddressLocals(req.session.data) : {})
  })
  router.post('/manage-account/' + ID + ORG_ADDRESS, (req, res) => {
    // The postcode form reloads the page with the addresses found.
    if (req.body.orgPostcode !== undefined) return res.redirect(PAGES + 'what-is-your-organisations-address?found=1')
    if (!req.body.orgAddress) return res.render(VIEW_ROOT + ORG_ADDRESS, Object.assign(orgAddressLocals(req.session.data), { error: true }))
    req.session.data.orgAddressSource = 'selected'
    res.redirect(PAGES + 'where-in-the-uk-is-your-organisation-based')
  })

  // The address select opens on a prompt rather than a real address, so an
  // untouched form has to be rejected with an error.
  router.post('/manage-account/' + ID + '/create-account/select-your-business-address', (req, res) => {
    if (!req.body.address) return res.render(VIEW_ROOT + '/create-account/select-your-business-address', { error: true })
    res.redirect(req.originalUrl)
  })

  // Manual address entry carries on to the nation question.
  router.post('/manage-account/' + ID + '/create-account/address-entry', (req, res) => {
    req.session.data.orgAddressSource = 'manual'
    res.redirect(PAGES + 'where-in-the-uk-is-your-organisation-based')
  })

  // The name and role select opens on a prompt, so an untouched form is an error.
  router.post('/manage-account/' + ID + '/create-account/your-details-and-role-reg-ch', (req, res) => {
    // With the details and role look-up switched off on the start page the select is shown
    // as normal, but submitting it gives the problem page, whose Enter details goes to the
    // typed version of the page.
    if (req.session.data.enrol11DetailsAndRoleDown) return res.redirect(PAGES + 'sorry-there-is-a-problem-with-the-companies-house-service')
    if (!req.body.nameAndRole) return res.render(VIEW_ROOT + '/create-account/your-details-and-role-reg-ch', { error: true, people: PEOPLE })
    res.redirect(PAGES + 'will-your-organisation-be-a-member-of-a-compliance-scheme')
  })

  // The typed version of the same page: the role select opens on a prompt, so an
  // untouched one is an error.
  router.post('/manage-account/' + ID + '/create-account/your-details-and-role', (req, res) => {
    if (!req.body.role) return res.render(VIEW_ROOT + '/create-account/your-details-and-role', { error: true })
    res.redirect(PAGES + 'will-your-organisation-be-a-member-of-a-compliance-scheme')
  })

  router.get('/manage-account/' + ID + '/create-account/approved-person-added', (req, res) => {
    // Once everyone on the Companies House record has been added there is no one
    // left to choose, so the page stops asking about another.
    res.render(VIEW_ROOT + '/create-account/approved-person-added', {
      approvedPeople: approvedPeople(req.session.data),
      canAddAnother: loopLocals(req.session.data).people.length > 0
    })
  })

  // Nominating a delegate and/or compliance scheme. Both does the delegate
  // first (see delegate-person-added) and the compliance scheme after.
  router.post('/manage-account/' + ID + '/create-account/do-you-want-to-nominate-a-delegate-or-compliance-scheme-for-your-organisation', (req, res) => {
    const choice = req.body.nominateDelegate
    if (choice === 'delegate' || choice === 'both') return res.redirect(PAGES + 'delegate-details-and-role')
    if (choice === 'compliance-scheme') return res.redirect(PAGES + 'compliance-scheme-add')
    if (choice === 'no') return res.redirect(PAGES + 'check-your-answers')
    res.redirect(req.originalUrl)
  })

  // Compliance scheme membership, asked after the user's own details and role:
  // Yes goes on to choose the scheme, No to the summary.
  router.post('/manage-account/' + ID + '/create-account/will-your-organisation-be-a-member-of-a-compliance-scheme', (req, res) => {
    const choice = req.body.complianceSchemeMember
    if (choice === 'yes') return res.redirect(PAGES + 'compliance-scheme-add')
    if (choice === 'no') return res.redirect(PAGES + 'check-your-answers')
    res.redirect(req.originalUrl)
  })

  // Delegates: each submission of the details page adds one and goes to the
  // summary, where Yes comes back to a blank details page for the next.
  // Blank fields fall back to example details so the summary is never empty.
  router.post('/manage-account/' + ID + '/create-account/delegate-details-and-role', (req, res) => {
    const d = req.session.data
    const b = req.body
    const index = parseInt(b.edit, 10) - 1
    const existing = (d.delegates || [])[index]
    // Changing a delegate keeps whatever was left blank; a new one falls back to examples.
    const pick = (value, current, fallback) => value || (existing ? current : fallback)
    const delegate = {
      firstName: pick(b.delegateFirstName, existing && existing.firstName, 'Mo'),
      lastName: pick(b.delegateLastName, existing && existing.lastName, 'Waters'),
      email: pick(b.delegateEmail, existing && existing.email, 'mo@example.com'),
      telephone: pick(b.delegateTelephone, existing && existing.telephone, '09999555777'),
      role: pick(b.delegateRole, existing && existing.role, 'Waste operations manager')
    }
    // Which approved person they act for. Only asked with more than one; otherwise it is the one.
    const approvers = approversFor(d)
    delegate.actingFor = approvers.length > 1 ? (b.delegateActingFor || (existing && existing.actingFor) || approvers[0]) : approvers[0]
    if (existing) {
      d.delegates[index] = delegate
    } else {
      d.delegates = (d.delegates || []).concat(delegate)
    }
    res.redirect(PAGES + 'delegate-person-added')
  })

  // The second delegate onwards is captioned with their number.
  // The second delegate onwards is captioned with their number. Change on a
  // delegate's card comes here with ?edit=<number> and shows their details.
  router.get('/manage-account/' + ID + '/create-account/delegate-details-and-role', (req, res) => {
    const delegates = req.session.data.delegates || []
    const editNumber = parseInt(req.query.edit, 10)
    const editing = delegates[editNumber - 1]
    res.render(VIEW_ROOT + '/create-account/delegate-details-and-role', {
      delegateNumber: delegates.length + 1,
      editNumber: editing ? editNumber : null,
      editing,
      approvers: approversFor(req.session.data)
    })
  })

  router.get('/manage-account/' + ID + '/create-account/delegate-person-added', (req, res) => {
    res.render(VIEW_ROOT + '/create-account/delegate-person-added', { delegates: req.session.data.delegates || [] })
  })
  // The card's Remove action. Delegates after the one removed move up a number.
  // With none left there is nothing to summarise, so go back to add one.
  router.get('/manage-account/' + ID + '/create-account/remove-delegate/:number', (req, res) => {
    const d = req.session.data
    const index = parseInt(req.params.number, 10) - 1
    d.delegates = (d.delegates || []).filter((x, i) => i !== index)
    res.redirect(PAGES + (d.delegates.length ? 'delegate-person-added' : 'delegate-details-and-role'))
  })

  router.post('/manage-account/' + ID + '/create-account/delegate-person-added', (req, res) => {
    if (req.body.addAnotherDelegate === 'yes') return res.redirect(PAGES + 'delegate-details-and-role')
    if (req.body.addAnotherDelegate === 'no') {
      // Both goes on to the compliance scheme; a delegate alone is done.
      return res.redirect(PAGES + (req.session.data.nominateDelegate === 'both' ? 'compliance-scheme-add' : 'check-your-answers'))
    }
    res.redirect(req.originalUrl)
  })

  router.post('/manage-account/' + ID + '/create-account/compliance-scheme-add', (req, res) => res.redirect(PAGES + 'compliance-scheme-confirm'))

  router.get('/manage-account/' + ID + '/create-account/compliance-scheme-confirm', (req, res) => {
    const chosen = SCHEMES.find((x) => x.value === req.session.data.complianceScheme)
    res.render(VIEW_ROOT + '/create-account/compliance-scheme-confirm', { schemeName: chosen ? chosen.text : DEFAULT_SCHEME })
  })

  // The approved people entered so far can be the compliance scheme's main
  // contact, plus the delegates when both were nominated.
  router.get('/manage-account/' + ID + '/create-account/compliance-scheme-main-contact', (req, res) => {
    const d = req.session.data
    const delegates = d.nominateDelegate === 'both' ? (d.delegates || []) : []
    const names = approvedPeople(d).concat(delegates).map((x) => x.firstName + ' ' + x.lastName)
    res.render(VIEW_ROOT + '/create-account/compliance-scheme-main-contact', { contacts: names.filter((n, i) => names.indexOf(n) === i) })
  })

  router.post('/manage-account/' + ID + '/create-account/check-your-answers', (req, res) => res.redirect(PAGES + confirmationPage(req.session.data)))

  // Everything entered through the journey, for the final check. Delegates fall
  // back to an example so the section is never empty.
  router.get('/manage-account/' + ID + '/create-account/check-your-answers', (req, res) => {
    const d = req.session.data
    // A compliance scheme section only when one was nominated; no delegate section
    // when none were captured.
    const nominatedScheme = d.nominateDelegate === 'compliance-scheme' || d.nominateDelegate === 'both' || d.complianceSchemeMember === 'yes'
    const chosen = SCHEMES.find((x) => x.value === d.complianceScheme)
    const escapeHtml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    // The registered address is the one chosen or typed in when Companies House could
    // not supply it, as lines; otherwise the template shows the example from the register.
    const addressLines = d.orgAddressSource === 'selected' && d.orgAddress
      ? d.orgAddress.split(', ')
      : d.orgAddressSource === 'manual'
        ? [d.addressLine1, d.addressLine2, d.addressTown, d.addressCounty, d.addressPostcode].filter((line) => line && line.trim())
        : null
    res.render(VIEW_ROOT + '/create-account/check-your-answers', {
      orgName: d.orgNameSource === 'manual' && d.orgName && d.orgName.trim() ? d.orgName.trim() : null,
      addressHtml: addressLines && addressLines.length ? addressLines.map(escapeHtml).join('<br>') : null,
      approvedPeopleList: approvedPeople(d),
      delegateList: d.delegates || [],
      // Change goes back to the yes / no question so the user can say no, or change their mind. A scheme nominated
      // through the delegate question has no yes / no answer, so that goes to the list.
      complianceSchemeChangePage: d.complianceSchemeMember === 'yes' || d.complianceSchemeMember === 'no' ? 'will-your-organisation-be-a-member-of-a-compliance-scheme' : 'compliance-scheme-add',
      complianceScheme: nominatedScheme ? {
        name: chosen ? chosen.text : DEFAULT_SCHEME,
        mainContact: !d.mainContact ? 'Not provided' : d.mainContact === 'no-preference' ? 'No preference' : d.mainContact
      } : d.complianceSchemeMember === 'no' ? { name: 'No compliance scheme' } : null
    })
  })

  // Confirmation for an approved person who nominated another approved person.
  // Those are the people added through the loop, or an example if none were.
  router.get('/manage-account/' + ID + '/create-account/confirmation-success-approved-person', (req, res) => {
    res.render(VIEW_ROOT + '/create-account/confirmation-success-approved-person', { nominatedList: nominatedApprovedPeople(req.session.data) })
  })

  // Confirmations for someone who is not an approved person, who gave an approved
  // person's details on their-details-and-role (or an example if they did not).
  // The delegate variation also names the delegates they nominated.
  const nonApprovedLocals = (d) => ({
    approvedPerson: d.theirFirstName || d.theirLastName
      ? { firstName: d.theirFirstName, lastName: d.theirLastName, email: d.theirEmail || 'approved@example.com' }
      : { firstName: 'Bill', lastName: 'Mill', email: 'bill@example.com' },
    delegateList: delegatesOrExample(d)
  })
  router.get('/manage-account/' + ID + '/create-account/confirmation-success-non-approved-person', (req, res) => {
    res.render(VIEW_ROOT + '/create-account/confirmation-success-non-approved-person', nonApprovedLocals(req.session.data))
  })
  router.get('/manage-account/' + ID + '/create-account/confirmation-success-non-approved-person-delegate', (req, res) => {
    res.render(VIEW_ROOT + '/create-account/confirmation-success-non-approved-person-delegate', nonApprovedLocals(req.session.data))
  })

  // Confirmation for an approved person who nominated both.
  router.get('/manage-account/' + ID + '/create-account/confirmation-success-approved-person-delegate', (req, res) => {
    const d = req.session.data
    res.render(VIEW_ROOT + '/create-account/confirmation-success-approved-person-delegate', {
      nominatedList: nominatedApprovedPeople(d),
      delegateList: delegatesOrExample(d)
    })
  })

  // Confirmation for an approved person who nominated a delegate.
  router.get('/manage-account/' + ID + '/create-account/confirmation-success-delegate', (req, res) => {
    res.render(VIEW_ROOT + '/create-account/confirmation-success-delegate', { delegateList: delegatesOrExample(req.session.data) })
  })

  // The card's Remove action. Approved person 1 is the user's own pick, so only
  // the people added through the loop (number 2 onwards) can be removed.
  router.get('/manage-account/' + ID + '/create-account/remove-approved-person/:number', (req, res) => {
    const d = req.session.data
    const index = parseInt(req.params.number, 10) - 2
    if (index >= 0) {
      d.approvedPeopleAdded = (d.approvedPeopleAdded || []).filter((x, i) => i !== index)
      d.approvedPeopleRecords = (d.approvedPeopleRecords || []).filter((x, i) => i !== index)
    }
    res.redirect(PAGES + 'approved-person-added')
  })

  // Yes on the summary page loops round to add another approved person.
  router.post('/manage-account/' + ID + '/create-account/approved-person-added', (req, res) => {
    const nominate = PAGES + 'do-you-want-to-nominate-a-delegate-or-compliance-scheme-for-your-organisation'
    // No question is asked once everyone has been added, so continuing goes on.
    if (loopLocals(req.session.data).people.length === 0) return res.redirect(nominate)
    if (req.body.addAnotherApprovedPerson === 'yes') return res.redirect(PAGES + 'approved-person-added-loop')
    if (req.body.addAnotherApprovedPerson === 'no') return res.redirect(nominate)
    res.redirect(req.originalUrl)
  })

  // Each pass through the loop offers only the people not yet added, and
  // records the one chosen. The select opens on a prompt, so an untouched form
  // is an error.
  router.get('/manage-account/' + ID + '/create-account/approved-person-added-loop', (req, res) => {
    res.render(VIEW_ROOT + '/create-account/approved-person-added-loop', loopLocals(req.session.data))
  })
  router.post('/manage-account/' + ID + '/create-account/approved-person-added-loop', (req, res) => {
    const d = req.session.data
    // With no name chosen, take the next person in the dropdown. If everyone
    // has been added there is no one left to add.
    const chosen = req.body.loopNameAndRole || loopLocals(d).people[0]
    if (!chosen) return res.redirect(PAGES + 'approved-person-added')
    const person = parsePerson(chosen)
    d.approvedPeopleAdded = (d.approvedPeopleAdded || []).concat(chosen)
    d.approvedPeopleRecords = (d.approvedPeopleRecords || []).concat(Object.assign(person, {
      email: req.body.loopEmail || emailFor(person),
      telephone: req.body.loopTelephone || '06666777555'
    }))
    res.redirect(PAGES + 'approved-person-added')
  })


  router.post('/manage-account/' + ID + '/create-account/:page', (req, res) => res.redirect(req.originalUrl))

  // The bare URL shows the list of built pages; start sits at the top.
  router.get('/manage-account/' + ID + '{/:page}', (req, res, next) => {
    if (!req.params.page) return res.redirect(PAGES + 'built-pages')
    if (req.params.page.replace(/\.html$/, '') !== 'start') return next()
    res.render(VIEW_ROOT + '/start', (err, html) => {
      if (err) return next()
      res.send(html)
    })
  })

  // Every other page is in create-account/.
  router.get('/manage-account/' + ID + '/create-account/:page', (req, res, next) => {
    const page = req.params.page.replace(/\.html$/, '')
    res.render(VIEW_ROOT + '/create-account/' + page, { pages: listPages(), people: PEOPLE, schemes: SCHEMES }, (err, html) => {
      if (err) return next()
      res.send(html)
    })
  })
}
