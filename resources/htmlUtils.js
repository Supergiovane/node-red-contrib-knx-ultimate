/* global window, document, MutationObserver, $, jQuery, RED */
/* eslint-disable camelcase */

// Keep informational tips aligned with the full width of our Node-RED editor forms.
// Node-RED applies a max-width to .form-tips by default, which otherwise leaves
// inconsistent empty space in wider edit dialogs.
;(function ensureKnxUltimateEditorStyles () {
  if (document.getElementById('knx-ultimate-editor-styles')) return
  const style = document.createElement('style')
  style.id = 'knx-ultimate-editor-styles'
  style.textContent = '.form-tips { width: 100% !important; max-width: none !important; box-sizing: border-box !important; background-color: #e8f5e9 !important; }'
  document.head.appendChild(style)
})()

// HUE, Matter and Cerebrum Ultimate load their own copy of this file in the same editor: the style above is
// the one of the first package loaded, and the functions with the same name are those of the last one.
// What only this package has needs its own id and its own names.
;(function ensureKnxUltimateGatewayStyles () {
  if (document.getElementById('knx-ultimate-gateway-styles')) return
  const style = document.createElement('style')
  style.id = 'knx-ultimate-gateway-styles'
  style.textContent =
    // File Cache Control: warning tip shown when the gateway does not write files.
    '.form-tips.knx-file-cache-disabled-tip { background-color: #fde4e1 !important; border-color: #f2a39b !important; color: #8a1c12 !important; }' +
    // Group address lists: the ETS devices under each address.
    ' .knx-ets-device { font-size: 11px; line-height: 15px; padding-left: 28px; color: #808080; }' +
    ' .knx-ets-flags { margin-left: 6px; padding: 0 3px; font-size: 10px; white-space: nowrap; color: inherit; }'
  document.head.appendChild(style)
})()

// 31/03/2020 Search Helper
function htmlUtilsfullCSVSearch (sourceText, searchString) {
  return KNX_matchGroupAddress(sourceText, searchString)
}

// Same search, that also looks in the ETS devices of the group address (entry is an item of knxUltimatecsv)
function KNX_matchGroupAddress (sourceText, searchString, entry) {
  const extraText = KNX_etsSearchText(entry).toLowerCase()
  let aSearchWords = []
  if (searchString.toLowerCase().includes('exactmatch')) {
    // Find only the strict exact match of group address. For example, if the string is 0/0/2exactmatch, i return only the item in the csv having
    // group address 0/0/2 (and not also, for example 0/0/20)
    // I can have also an exact string like '0/0/1exactmatch 1.000', (GA or any text, plus the datapoint) and i must take it into consideration
    const aSearchStrings = searchString.split(' ')
    for (let index = 0; index < aSearchStrings.length; index++) {
      const element = aSearchStrings[index]
      if (element.includes('exactmatch')) {
        aSearchWords.push(element.replace('exactmatch', ' ')) // The last ' ' allow to return the exact match
      } else {
        aSearchWords.push(element) // The last ' ' allow to return the exact match
      }
    }
  } else {
    aSearchWords = searchString.toLowerCase().split(' ')
  }

  // This searches for all words in a string
  let i = 0
  for (let index = 0; index < aSearchWords.length; index++) {
    // Exact group address: the text starts with it, otherwise 5/5/2 would also find 15/5/2
    if (/^\d+\/\d+\/\d+ $/.test(aSearchWords[index])) {
      if (sourceText.startsWith(aSearchWords[index])) i += 1
    } else if (sourceText.toLowerCase().indexOf(aSearchWords[index]) > -1) i += 1
    else if (extraText.indexOf(aSearchWords[index]) > -1) i += 1
  }
  return i === aSearchWords.length
}

// 2025-09 Secure KNX helpers for GA autocompletes
// Cache for secure GA lists per serverId
window.__knxSecureGAsCache = window.__knxSecureGAsCache || {}

function KNX_fetchSecureGAs (serverId) {
  return new Promise((resolve) => {
    try {
      if (window.__knxSecureGAsCache[serverId] instanceof Set) {
        resolve(window.__knxSecureGAsCache[serverId])
        return
      }
      $.getJSON('knxUltimateKeyringDataSecureGAs?serverId=' + serverId + '&_=' + new Date().getTime(), (data) => {
        try {
          const set = new Set()
          if (Array.isArray(data)) data.forEach(ga => { if (typeof ga === 'string') set.add(ga) })
          window.__knxSecureGAsCache[serverId] = set
          resolve(set)
        } catch (e) { resolve(new Set()) }
      }).fail(function () { resolve(new Set()) })
    } catch (e) { resolve(new Set()) }
  })
}

// ETS devices linked to the group addresses, imported from the .knxproj file.
// Several fields can ask for them while an editor opens: the answer is shared for a few seconds.
window.__knxEtsDevicesCache = window.__knxEtsDevicesCache || {}

function KNX_fetchEtsDevices (serverId) {
  const cached = window.__knxEtsDevicesCache[serverId]
  if (cached && Date.now() - cached.time < 5000) return cached.request
  const request = new Promise((resolve) => {
    $.getJSON('knxUltimatecsv?nodeID=' + encodeURIComponent(serverId), (data) => {
      const devices = new Map()
      if (Array.isArray(data)) data.forEach((entry) => { if (entry && Array.isArray(entry.devices)) devices.set(entry.ga, entry.devices) })
      resolve(devices)
    }).fail(() => {
      delete window.__knxEtsDevicesCache[serverId]
      resolve(new Map())
    })
  })
  window.__knxEtsDevicesCache[serverId] = { time: Date.now(), request }
  return request
}

// "1.1.46 Actuator · #50 Output C - Switch · C-W---"
function KNX_etsDeviceText (device) {
  const object = [Number.isInteger(device.objectNumber) ? '#' + device.objectNumber : '', device.object].filter(Boolean).join(' ')
  return [[device.address, device.name].filter(Boolean).join(' '), object, device.flags].filter(Boolean).join(' · ')
}

// Text used to find a group address also by device, room, product or communication object
function KNX_etsSearchText (entry) {
  if (!entry || !Array.isArray(entry.devices)) return ''
  return entry.devices.map((device) => [KNX_etsDeviceText(device), device.room, device.product, device.manufacturer].filter(Boolean).join(' ')).join(' ')
}

// Lines with the ETS devices of a group address, the same in every list
function KNX_appendEtsDevices ($row, devices) {
  const maxDevices = 4
  if (!Array.isArray(devices) || devices.length === 0) return
  devices.slice(0, maxDevices).forEach((device) => {
    const line = $('<div>', { class: 'knx-ets-device' }).appendTo($row)
    const object = KNX_etsDeviceText({ objectNumber: device.objectNumber, object: device.object })
    $('<span>').text([device.address, device.name].filter(Boolean).join(' ')).appendTo(line)
    if (device.room) $('<span>').text(' (' + device.room + ')').appendTo(line)
    if (object) $('<span>').text(' · ' + object).appendTo(line)
    if (device.flags) $('<code>', { class: 'knx-ets-flags' }).text(device.flags).appendTo(line)
  })
  if (devices.length > maxDevices) $('<div>', { class: 'knx-ets-device' }).text('+' + (devices.length - maxDevices)).appendTo($row)
  $row.attr('title', devices.map((device) => KNX_etsDeviceText(device) + [device.product, device.manufacturer].filter(Boolean).map((text) => '\n    ' + text).join('')).join('\n'))
}

// One line of the group address list: address, name and datapoint, then the ETS devices
function KNX_renderGroupAddress (ul, { label, isSecure, devices }) {
  const row = $('<div>')
  const title = $('<div>').text(label).appendTo(row)
  if (isSecure) title.css('color', 'green').prepend('<i class="fa fa-shield"></i> ')
  KNX_appendEtsDevices(row, devices)
  return $('<li>').append(row).appendTo(ul)
}

// The list opens filtered by what is already in the field: a complete group address shows only itself, an empty
// field shows them all. After a comma ("command GA, status GA") only the last address counts.
function KNX_groupAddressTerm (value) {
  const text = String(value || '')
  const start = text.lastIndexOf(',') + 1
  const last = text.slice(start).trim()
  const address = /^\d+\/\d+\/\d+(?=\s|$)/.exec(last)
  return text.slice(0, start) + (address ? address[0] + 'exactmatch' : last)
}

// Every group address field goes through here, after its .autocomplete({...}): same way to open, same look.
function KNX_setupGroupAddressField ($input, serverId) {
  if (!$input || !$input.length || !$input.autocomplete('instance')) return
  const instance = $input.autocomplete('instance')
  $input.data('knxGaAutocomplete', true)

  let secureGAs = new Set()
  let etsDevices = new Map()
  const ready = serverId
    ? Promise.all([KNX_fetchSecureGAs(serverId), KNX_fetchEtsDevices(serverId)]).then((result) => { [secureGAs, etsDevices] = result })
    : Promise.resolve()
  instance._renderItem = (ul, item) => {
    const ga = item.ga || (/\d+\/\d+\/\d+/.exec(item.value) || [])[0]
    return KNX_renderGroupAddress(ul, { label: item.label, isSecure: secureGAs.has(ga), devices: etsDevices.get(ga) })
  }

  // .knxAutocomplete: the automatic opening that this file (and its copies) adds to every autocomplete, see below
  let mouseDown = false
  let timer
  const open = () => {
    clearTimeout(timer)
    timer = setTimeout(() => ready.then(() => {
      if ($input.autocomplete('instance') !== instance || instance.options.disabled || !$input.is(':focus')) return
      instance.search(KNX_groupAddressTerm($input.val()))
    }), 0)
  }
  $input.off('.knxAutocomplete .knxGroupAddress')
    .on('mousedown.knxGroupAddress', () => { mouseDown = true })
    .on('focus.knxGroupAddress', () => { if (!mouseDown) open() }) // With the mouse, the click opens it
    .on('click.knxGroupAddress', () => { mouseDown = false; open() })
    .on('blur.knxGroupAddress', () => { mouseDown = false; clearTimeout(timer) })
}

// Name used before KNX_setupGroupAddressField
function KNX_enableSecureFormatting ($input, serverId) {
  KNX_setupGroupAddressField($input, serverId)
}

// Expose helpers
window.htmlUtilsfullCSVSearch = htmlUtilsfullCSVSearch
window.KNX_fetchSecureGAs = KNX_fetchSecureGAs
window.KNX_matchGroupAddress = KNX_matchGroupAddress
window.KNX_appendEtsDevices = KNX_appendEtsDevices
window.KNX_groupAddressTerm = KNX_groupAddressTerm
window.KNX_setupGroupAddressField = KNX_setupGroupAddressField
window.KNX_enableSecureFormatting = KNX_enableSecureFormatting

function KNX_cleanAutocompleteTerm (term) {
  if (typeof term !== 'string') return ''
  return term.replace(/exactmatch/gi, ' ').replace(/\s+/g, ' ').trim()
}

window.KNX_cleanAutocompleteTerm = KNX_cleanAutocompleteTerm

// File Cache Control: show a tip when the selected gateway does not write files to disk.
// isRelevant() tells whether the node currently uses files; returns the refresh function.
function KNX_bindFileCacheDisabledTip ($tip, $server, isRelevant) {
  if (!($tip && $tip.length)) return function () { }
  $tip.addClass('knx-file-cache-disabled-tip').text(RED._('node-red-contrib-knx-ultimate/knxUltimate-config:knxUltimate-config.file_cache.disabled_tip'))
  const refresh = function () {
    let disabled = false
    try {
      const gateway = RED.nodes.node($server.val())
      disabled = Boolean(gateway && gateway.fileCacheMode === 'disabled')
    } catch (e) { }
    $tip.toggle(disabled && (typeof isRelevant !== 'function' || isRelevant() === true))
  }
  $server.on('change.knxFileCacheTip', refresh)
  refresh()
  return refresh
}

window.KNX_bindFileCacheDisabledTip = KNX_bindFileCacheDisabledTip

// 2025-09: Make DPT selects searchable via jQuery UI Autocomplete
function KNX_makeSelectSearchable ($select) {
  try {
    if (!($select && $select.length)) return
    const id = $select.attr('id') || ('knx-dpt-' + Math.random().toString(36).slice(2))
    $select.attr('id', id)
    const prevCount = $select.data('knx-options-count')
    const curCount = $select.find('option').length
    const already = $select.data('knx-searchable') === true
    const needsSync = already && prevCount !== curCount

    function buildSource () {
      const items = []
      $select.find('option').each(function () {
        const v = $(this).attr('value')
        const t = $(this).text()
        items.push({ label: t, value: v })
      })
      return items
    }

    function syncFromSelect ($input) {
      try {
        const txt = ($select.find('option:selected').text()) || ''
        if ($input) { $input.val(txt) }
        // refresh source
        if ($input && $input.data('ui-autocomplete')) {
          $input.autocomplete('option', 'source', buildSource())
        }
        $select.data('knx-options-count', curCount)
      } catch (e) { }
    }

    if (!already) {
      // Create input next to select
      const width = $select.outerWidth() || 200
      const $input = $('<input type="text" class="knx-dpt-combobox" autocomplete="off" />')
        .attr('id', id + '-search')
        .css('width', width + 'px')
      $select.after($input)
      // Hide original select but keep in DOM for value binding
      $select.hide()
      // Init autocomplete
      $input.autocomplete({
        minLength: 0,
        source: buildSource(),
        select: function (event, ui) {
          try { event.preventDefault() } catch (e) {}
          $input.val(ui.item.label)
          $select.val(ui.item.value).trigger('change')
        },
        focus: function (event, ui) {
          try { event.preventDefault() } catch (e) {}
          $input.val(ui.item.label)
        }
      }).on('focus click', function () {
        // Always show full list on click/focus
        try { $(this).autocomplete('search', '') } catch (e) {}
      })
      // Initial sync
      syncFromSelect($input)
      // When select value changes programmatically, keep input in sync
      $select.on('change', function () { syncFromSelect($input) })
      $select.data('knx-searchable', true)
    } else if (needsSync) {
      // Only refresh source and text
      const $input = $('#' + id + '-search')
      syncFromSelect($input)
    }
  } catch (e) { }
}

// Auto-enhance any select whose id contains 'dpt'
(function () {
  if (window.__knx_dptObserverSetup) return; window.__knx_dptObserverSetup = true
  function enhance (root) {
    try {
      $(root).find('select[id*="dpt"]').each(function () { KNX_makeSelectSearchable($(this)) })
    } catch (e) {}
  }
  try {
    const observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (!m.addedNodes) return
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return
          // If a select is added
          if (n.matches && n.matches('select[id*="dpt"]')) { enhance(n); return }
          // If options are added to an existing select
          if (n.matches && n.matches('option')) {
            const sel = n.closest && n.closest('select')
            if (sel && sel.id && sel.id.indexOf('dpt') > -1) { KNX_makeSelectSearchable($(sel)) }
            return
          }
          enhance(n)
        })
      })
    })
    observer.observe(document.body, { childList: true, subtree: true })
    // Initial pass
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { enhance(document.body) })
    } else { enhance(document.body) }
  } catch (e) {}
})()

window.KNX_makeSelectSearchable = KNX_makeSelectSearchable

// Ensure autocomplete lists open immediately on focus/click
;(function ($) {
  if (!$.ui || !$.ui.autocomplete) return
  const _create = $.ui.autocomplete.prototype._create
  $.ui.autocomplete.prototype._create = function () {
    _create.call(this)
    const self = this
    const showAll = (val) => {
      if (self.options.disabled) return
      const term = (typeof val === 'string') ? val : self.element.val() || ''
      const minLen = self.options.minLength || 0
      const query = term.length >= minLen ? term : ''
      try {
        self.search(query)
      } catch (error) { }
    }
    this.element.on('focus.knxAutocomplete click.knxAutocomplete', function () {
      clearTimeout(self._knxAutoTimer)
      const isDptCombobox = $(this).hasClass('knx-dpt-combobox')
      self._knxAutoTimer = setTimeout(function () {
        // DPT comboboxes must keep the full dropdown open even when an existing value is clicked.
        showAll(isDptCombobox ? '' : undefined)
      }, 0)
    })
    this.element.on('mousedown.knxAutocomplete', function () {
      clearTimeout(self._knxAutoTimer)
      self._knxAutoTimer = setTimeout(function () { showAll('') }, 0)
    })
  }

  const _normalize = $.ui.autocomplete.prototype._normalize
  $.ui.autocomplete.prototype._normalize = function (items) {
    let normalized
    try {
      normalized = _normalize.call(this, items)
    } catch (error) {
      normalized = []
    }
    if (Array.isArray(normalized) && normalized.length > 0) {
      return normalized
    }
    const $element = this.element
    if (!$element || !$element.length) {
      return Array.isArray(normalized) ? normalized : []
    }
    const isGaAutocomplete = !!$element.data('knxGaAutocomplete')
    if (!isGaAutocomplete) {
      return Array.isArray(normalized) ? normalized : []
    }
    const rawTerm = (typeof this.term === 'string') ? this.term : ''
    const cleanedTerm = KNX_cleanAutocompleteTerm(rawTerm)
    if (!cleanedTerm) {
      return Array.isArray(normalized) ? normalized : []
    }
    return [{
      label: `${cleanedTerm} #  # `,
      value: cleanedTerm,
      ga: cleanedTerm,
      devicename: '',
      dpt: '',
      isSecure: false,
      __knxFallback: true
    }]
  }
})(jQuery)
