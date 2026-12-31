const { expect } = require('chai')
const { formatStatusDateTime } = require('../resources/statusDateTime')

describe('Date and time in the node status', () => {
  const date = new Date(2026, 11, 31, 8, 3, 5)

  it('formats the date as chosen in the gateway', () => {
    expect(formatStatusDateTime(date, { format: 'iso' })).to.equal('2026-12-31 08:03:05')
    expect(formatStatusDateTime(date, { format: 'isoNoSeconds' })).to.equal('2026-12-31 08:03')
    expect(formatStatusDateTime(date, { format: 'custom', custom: 'DD MMM [at] h:mm a', locale: 'en-GB' })).to.equal('31 Dec at 8:03 am')
    expect(formatStatusDateTime(date, { format: 'custom', custom: 'DD MMM', locale: 'it-IT' })).to.equal('31 dic')
  })

  it('keeps the legacy format, and survives an unknown locale and an invalid date', () => {
    const legacy = `31, ${date.toLocaleTimeString()}`
    expect(formatStatusDateTime(date)).to.equal(legacy)
    expect(formatStatusDateTime(date, { format: 'legacy', legacyDayLabel: true })).to.equal('day ' + legacy)
    expect(formatStatusDateTime(date, { format: 'custom', custom: 'DD MMM', locale: 'not a locale' })).to.match(/^31 ./)
    expect(formatStatusDateTime('x', { format: 'iso' })).to.equal('')
  })
})
