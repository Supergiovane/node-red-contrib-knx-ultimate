// Behaviour shared by the editors of the KNX Ultimate nodes. The look is in knxEditorUI.css.
(function (scope) {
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

  const init = ($root, translate) => {
    initHelp($root, translate)
    initPasswords($root)
    initCheckboxes($root)
  }

  scope.KNXUltimateEditorUI = { init, initCheckboxes, bindChoice }
})(window)
