//
// For guidance on how to create filters see:
// https://prototype-kit.service.gov.uk/docs/filters
//

const govukPrototypeKit = require('govuk-prototype-kit')
const addFilter = govukPrototypeKit.views.addFilter

// Add your filters here

// An ISO date (2026-08-04) as GOV.UK style: "4 August 2026".
// Parsed as UTC so the output does not shift by timezone.
addFilter('govukDate', (iso) => {
  if (!iso) return ''
  const date = new Date(`${iso}T00:00:00Z`)
  if (isNaN(date)) return iso
  return date.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  })
})

