// Behaviour shared by the editors of the KNX Ultimate nodes. The look is in knxEditorUI.css.
(function (scope) {
  if (scope.KNXUltimateEditorUI) return // Every node loads this file: its listeners must be added once
  const CONFIG = 'node-red-contrib-knx-ultimate/knxUltimate-config:knxUltimate-config.'
  const common = key => RED._(CONFIG + 'ui.' + key)

  // "?" button: opens the explanation of the row, taken from the translation named by data-help
  const initHelp = ($root, translate) => {
    $root.find('[data-help]').each(function () {
      const $row = $(this)
      if ($row.children('.knx-help-button').length) return
      const $tip = $('<div class="form-tips knx-help-text"></div>').html(translate($row.attr('data-help'))).hide()
      const $button = $('<button type="button" class="knx-help-button" aria-expanded="false">?</button>').attr({ title: common('help'), 'aria-label': common('help') })
      $button.on('click', function (event) {
        event.preventDefault()
        const open = $button.attr('aria-expanded') !== 'true'
        $button.attr('aria-expanded', String(open))
        $tip.toggle(open)
      })
      $row.append($button, $tip)
    })
  }

  // Eye button of the passwords. A saved credential never comes back to the editor, so there is nothing to show.
  const initPasswords = $root => {
    $root.find('.knx-show-password').each(function () {
      const $button = $(this)
      const $input = $button.prev('input')
      const refresh = () => $button.toggle($input.val() !== '' && $input.val() !== '__PWRD__')
      $button.attr({ title: common('show_password'), 'aria-label': common('show_password') }).on('click', function (event) {
        event.preventDefault()
        const show = $input.attr('type') === 'password'
        $input.attr('type', show ? 'text' : 'password')
        $button.attr('aria-pressed', String(show)).find('i').attr('class', show ? 'fa fa-eye-slash' : 'fa fa-eye')
      })
      $input.on('input change', refresh)
      refresh()
    })
  }

  // The checkboxes of the options look like the Yes/No buttons. The checkbox stays under them, with the keyboard
  // and the label: the style reads its state, so the buttons are right also when the code of a node changes it.
  const initCheckboxes = $root => {
    $root.find('.form-row-checkbox, .knx-check-field').children('input[type="checkbox"]').each(function () {
      const $field = $(this)
      if ($field.next('.knx-check').length) return
      const button = value => $('<span></span>').addClass('knx-check-' + value).text(RED._(CONFIG + 'properties.autoReconnect_' + value))
        .on('click', () => {
          const checked = value === 'yes'
          if ($field.prop('disabled') || $field.prop('checked') === checked) return
          $field.trigger('focus')[0].click()
        })
      $('<span class="knx-yes-no knx-check" aria-hidden="true"></span>').append(button('yes'), button('no')).insertAfter($field)
    })
    // Same look for the options saved as the texts "true" and "false", which are in a hidden select
    $root.find('.form-row-checkbox').children('select').each(function () {
      const $field = $(this)
      if ($field.next('.knx-check').length) return
      const button = (value, text) => $('<button type="button"></button>').val(value).text(RED._(CONFIG + 'properties.autoReconnect_' + text))
      const $buttons = $('<span class="knx-yes-no knx-check" role="group"></span>').attr('aria-label', $field.siblings('label').text().trim())
      bindChoice($buttons.append(button('true', 'yes'), button('false', 'no')).insertAfter($field), $field)
    })
  }

  // Buttons in place of a checkbox (values yes and no) or of a select. The hidden field keeps the value.
  const bindChoice = ($buttons, $field) => {
    const isCheckbox = $field.is(':checkbox')
    const refresh = () => {
      const value = isCheckbox ? ($field.prop('checked') ? 'yes' : 'no') : $field.val()
      $buttons.find('button').each(function () {
        const selected = this.value === value
        $(this).toggleClass('selected', selected).attr('aria-pressed', String(selected))
      })
    }
    $buttons.on('click', 'button', function (event) {
      event.preventDefault()
      if (isCheckbox) $field.prop('checked', this.value === 'yes'); else $field.val(this.value)
      $field.trigger('change')
    })
    $field.on('change', refresh)
    refresh()
  }

  // With the cursor in a number, the browser uses the wheel to change the value: the window must scroll instead
  document.addEventListener('wheel', event => {
    const field = event.target
    if (field.type === 'number' && field === document.activeElement && $(field).closest('#knx-ui, .knx-ui').length) field.blur()
  }, { passive: true })

  // Flashes the fields changed by the code of the node after an action of the user, for example the datapoint that
  // comes with a group address. It compares the values before and after the action, so it works for every field of
  // every editor. The field the user is working on does not flash, nor do the values loaded when the editor opens.
  const initAutoChangeFlash = () => {
    const ROOT = '#knx-ui, .knx-ui'
    const FIELDS = 'input:not([type="hidden"], [type="button"], [type="file"]), select, textarea'
    const SKIP = '.monaco-editor, .ace_editor, #mqtt-ga-list' // Code editors, and the list with its own "all" and "none" buttons
    const CHECKS = [0, 120, 400, 1000, 2000] // Some values arrive later, from the server
    const known = new WeakMap()
    let root = null
    let own = []
    let timers = []

    const read = field => {
      // The text box of a searchable datapoint stands for the select before it
      const source = field.classList.contains('knx-dpt-combobox') ? (field.previousElementSibling || field) : field
      if (source.tagName === 'SELECT') return source.selectedIndex < 0 ? undefined : source.value
      return source.type === 'checkbox' || source.type === 'radio' ? source.checked : source.value
    }
    const fields = () => [...root.querySelectorAll(FIELDS)].filter(field =>
      !field.closest(SKIP) && !(field.tagName === 'TEXTAREA' && field.style.display === 'none'))

    // What to flash: the field, the buttons that stand for it, or the tab it is in. Nothing if its option is hidden.
    const visiblePart = field => {
      let part = field
      const $buttons = $(field).siblings('.knx-yes-no, .red-ui-typedInput-container')
      if (field.style.display === 'none' || field.type === 'checkbox') {
        if ($buttons.length) part = $buttons[0]
        else if (field.style.display === 'none') return null
      }
      for (let element = part; element && element !== root; element = element.parentElement) {
        if (getComputedStyle(element).display !== 'none') continue
        if (!element.classList.contains('ui-tabs-panel')) return null
        part = $(element).closest('.ui-tabs').find('.ui-tabs-nav a').filter((i, link) => link.hash === '#' + element.id)[0]
        if (!part) return null
      }
      return part
    }

    const flash = element => {
      element.classList.remove('knx-flash')
      void element.offsetWidth // Restarts the animation
      element.classList.add('knx-flash')
    }

    const check = () => {
      if (!root || !root.isConnected) return
      const parts = new Set()
      fields().forEach(field => {
        const before = known.get(field)
        const now = read(field)
        known.set(field, now)
        if (before !== undefined && now !== undefined && before !== now && !own.includes(field)) parts.add(visiblePart(field))
      })
      parts.forEach(part => { if (part) flash(part) })
    }

    // The fields the user is changing: the target, or the hidden field under the Yes/No buttons
    const ownFields = target => {
      if (target.closest('.ui-autocomplete, .red-ui-typedInput-options')) return own
      const buttons = target.closest('.knx-yes-no')
      return buttons ? $(buttons).siblings('input, select').get() : [target]
    }

    const onAction = event => {
      if (!event.isTrusted || !event.target.closest) return
      const target = event.target
      const inList = target.closest('.ui-autocomplete, .red-ui-typedInput-options')
      const newRoot = inList ? root : target.closest(ROOT)
      if (!newRoot) return
      const nextOwn = ownFields(target)
      if (timers.length && newRoot === root) { // The previous action may have changes not shown yet
        own = own.concat(nextOwn)
        check()
      }
      root = newRoot
      own = nextOwn
      fields().forEach(field => known.set(field, read(field)))
      timers.forEach(clearTimeout)
      timers = CHECKS.map((delay, index) => setTimeout(() => {
        check()
        if (index === CHECKS.length - 1) timers = []
      }, delay))
    }

    // "Capture" comes before the code of the nodes
    ;['pointerdown', 'click', 'keydown', 'input', 'change'].forEach(type => document.addEventListener(type, onAction, true))
    document.addEventListener('animationend', event => {
      if (event.animationName.startsWith('knx-flash')) event.target.classList.remove('knx-flash')
    })
  }
  initAutoChangeFlash()

  const init = ($root, translate) => {
    initHelp($root, translate)
    initPasswords($root)
    initCheckboxes($root)
  }

  scope.KNXUltimateEditorUI = { init, initCheckboxes, bindChoice }
})(window)
