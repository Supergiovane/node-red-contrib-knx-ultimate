/* Date and time in the status of the nodes: used by the gateway at runtime and by its editor, for the preview. */
(function (root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  if (root) root.KNXUltimateStatusDateTime = api
}(typeof window !== 'undefined' ? window : globalThis, function () {
  const pad2 = (value) => String(value).padStart(2, '0')
  const formatTimezoneOffset = (date) => {
    const minutes = -date.getTimezoneOffset()
    const abs = Math.abs(minutes)
    return `${minutes >= 0 ? '+' : '-'}${pad2(Math.floor(abs / 60))}:${pad2(abs % 60)}`
  }

  const formatters = new Map()
  const monthShort = (date, locale) => {
    if (!formatters.has(locale)) {
      let formatter
      try {
        formatter = new Intl.DateTimeFormat(locale || undefined, { month: 'short' })
      } catch (error) { // Unknown locale
        formatter = new Intl.DateTimeFormat(undefined, { month: 'short' })
      }
      formatters.set(locale, formatter)
    }
    return formatters.get(locale).format(date)
  }

  const formatDateTimeTokens = (date, format, locale) => {
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hour24 = date.getHours()
    const minute = date.getMinutes()
    const second = date.getSeconds()
    const hour12 = (hour24 % 12) || 12
    const ampm = hour24 < 12 ? 'AM' : 'PM'

    const tokenValues = {
      YYYY: String(year),
      YY: pad2(year % 100),
      MMM: monthShort(date, locale),
      MM: pad2(month),
      M: String(month),
      DD: pad2(day),
      D: String(day),
      HH: pad2(hour24),
      H: String(hour24),
      hh: pad2(hour12),
      h: String(hour12),
      mm: pad2(minute),
      ss: pad2(second),
      A: ampm,
      a: ampm.toLowerCase(),
      Z: formatTimezoneOffset(date)
    }

    const tokens = Object.keys(tokenValues).sort((a, b) => b.length - a.length)
    let out = ''
    let i = 0
    while (i < format.length) {
      const ch = format[i]
      if (ch === '[') {
        const end = format.indexOf(']', i + 1)
        if (end === -1) {
          out += ch
          i += 1
        } else {
          out += format.slice(i + 1, end)
          i = end + 1
        }
        continue
      }
      let matched = false
      for (const token of tokens) {
        if (format.startsWith(token, i)) {
          out += tokenValues[token]
          i += token.length
          matched = true
          break
        }
      }
      if (!matched) {
        out += ch
        i += 1
      }
    }
    return out
  }

  // format: legacy | iso | isoNoSeconds | custom
  function formatStatusDateTime (value, { format, custom, locale, legacyDayLabel } = {}) {
    let date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    try {
      if (format === 'iso') return formatDateTimeTokens(date, 'YYYY-MM-DD HH:mm:ss')
      if (format === 'isoNoSeconds') return formatDateTimeTokens(date, 'YYYY-MM-DD HH:mm')
      if (format === 'custom') return formatDateTimeTokens(date, custom || 'DD MMM HH:mm', locale)
    } catch (error) {
      date = new Date()
    }
    const legacy = `${date.getDate()}, ${date.toLocaleTimeString()}`
    return legacyDayLabel ? `day ${legacy}` : legacy
  }

  return { formatStatusDateTime }
}))
