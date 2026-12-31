// Behaviour shared by the editors of the KNX Ultimate nodes. The look is in knxEditorUI.css.
(function (scope) {
  const COMMON = 'node-red-contrib-knx-ultimate/knxUltimate-config:knxUltimate-config.ui.'
  const common = key => RED._(COMMON + key)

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
  }

  scope.KNXUltimateEditorUI = { init, bindChoice }
})(window)
