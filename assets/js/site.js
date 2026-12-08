/* Endeal public pages - the little behaviour the static site needs:
   the request buttons, the app advert, the premium sheet and the request
   form on the main page,
   the theme switch, the two nav menus, the footer sections on phones,
   and the highlight in the legal pages' contents list.
   No build step, no dependencies. */
;(function () {
  'use strict'

  var root = document.documentElement

  // --- theme ---------------------------------------------------------------

  var STORAGE_KEY = 'endeal-theme'

  var readTheme = function () {
    try {
      return localStorage.getItem(STORAGE_KEY)
    } catch (e) {
      return null
    }
  }

  var applyTheme = function (theme) {
    root.setAttribute('data-theme', theme)
    var buttons = document.querySelectorAll('[data-theme-toggle]')
    for (var i = 0; i < buttons.length; i++) {
      var next = theme === 'dark' ? 'light' : 'dark'
      var label = buttons[i].getAttribute('data-label-' + next)
      if (label) buttons[i].setAttribute('aria-label', label)
    }
  }

  var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
  applyTheme(readTheme() || (systemDark && systemDark.matches ? 'dark' : 'light'))

  if (systemDark && systemDark.addEventListener) {
    systemDark.addEventListener('change', function (event) {
      if (!readTheme()) applyTheme(event.matches ? 'dark' : 'light')
    })
  }

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest && event.target.closest('[data-theme-toggle]')
    if (!toggle) return
    var theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
    applyTheme(theme)
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch (e) {}
  })

  // --- menus (language, phone menu) ----------------------------------------
  // Same markup as the app's Dropdown component; one open at a time.

  var closeMenus = function (except) {
    var open = document.querySelectorAll('[data-dropdown]')
    for (var i = 0; i < open.length; i++) {
      if (open[i] === except) continue
      var button = open[i].querySelector('[data-dropdown-button]')
      var menu = open[i].querySelector('[data-dropdown-menu]')
      if (!button || !menu) continue
      button.setAttribute('aria-expanded', 'false')
      button.classList.remove('open')
      menu.hidden = true
    }
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-dropdown-button]')
    if (button) {
      var container = button.closest('[data-dropdown]')
      var menu = container.querySelector('[data-dropdown-menu]')
      var open = button.getAttribute('aria-expanded') === 'true'
      closeMenus(container)
      button.setAttribute('aria-expanded', open ? 'false' : 'true')
      button.classList.toggle('open', !open)
      menu.hidden = open
      event.preventDefault()
      return
    }
    if (!(event.target.closest && event.target.closest('[data-dropdown]'))) closeMenus(null)
  })

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return
    var container = document.activeElement && document.activeElement.closest
      ? document.activeElement.closest('[data-dropdown]')
      : null
    closeMenus(null)
    if (container) {
      var button = container.querySelector('[data-dropdown-button]')
      if (button) button.focus()
    }
  })

  // --- footer sections (they fold on phones) -------------------------------

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest && event.target.closest('[data-footer-toggle]')
    if (!toggle) return
    var list = document.getElementById(toggle.getAttribute('aria-controls'))
    if (!list) return
    var open = toggle.getAttribute('aria-expanded') === 'true'
    toggle.setAttribute('aria-expanded', open ? 'false' : 'true')
    list.classList.toggle('open', !open)
    list.classList.toggle('collapsed', open)
    var arrow = toggle.querySelector('.footer-section-arrow')
    if (arrow) arrow.textContent = open ? '▾' : '▴'
  })

  // --- legal pages: mark the section being read ----------------------------

  var links = document.querySelectorAll('.doc-toc-list a')
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {}
    var targets = []
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute('href').slice(1)
      var heading = document.getElementById(id)
      if (!heading) continue
      if (!byId[id]) byId[id] = []
      byId[id].push(links[i])
      targets.push(heading)
    }

    var mark = function (id) {
      for (var key in byId) {
        for (var n = 0; n < byId[key].length; n++) {
          if (key === id) byId[key][n].setAttribute('aria-current', 'location')
          else byId[key][n].removeAttribute('aria-current')
        }
      }
    }

    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting
          })
          .sort(function (a, b) {
            return a.boundingClientRect.top - b.boundingClientRect.top
          })
        if (visible[0]) mark(visible[0].target.id)
      },
      { rootMargin: '-110px 0px -65% 0px' },
    )
    targets.forEach(function (heading) {
      observer.observe(heading)
    })

    // Jumping from the phone contents list should also close it.
    var details = document.querySelector('.doc-toc-mobile')
    if (details) {
      details.addEventListener('click', function (event) {
        if (event.target.closest('a')) details.open = false
      })
    }
  }

  // --- main page: "Apply for your building" -------------------------------
  // Every request button scrolls to the form and puts the cursor in it.

  var reduceMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('[data-go-request]')
    if (!link) return
    var target = document.getElementById('request') || document.getElementById('contact')
    if (!target) return
    event.preventDefault()
    target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' })
    window.setTimeout(function () {
      var input = document.querySelector('#request input')
      if (input) input.focus({ preventScroll: true })
    }, 450)
  })

  // --- main page: the app advert's phone -----------------------------------
  // Shows the four screens in turn; pointing at it or focusing a button in it
  // pauses it. Nothing moves when the system asks for reduced motion.

  var STEP_MS = 3800
  var stage = document.querySelector('[data-showcase]')
  if (stage) {
    var views = stage.querySelectorAll('[data-screen]')
    var tabs = stage.querySelectorAll('.asv-tabs > span')
    var switches = stage.querySelectorAll('[data-screen-button]')
    var index = 0
    var paused = false
    var reduced = reduceMotion()
    var timer = null

    var playing = function () {
      return !paused && !reduced
    }

    // A fresh element restarts the progress bar's CSS animation.
    var restartBar = function () {
      var bar = switches[index] && switches[index].querySelector('.app-show-switch-bar')
      if (bar) bar.innerHTML = '<span></span>'
    }

    var schedule = function () {
      window.clearTimeout(timer)
      if (!playing()) return
      timer = window.setTimeout(function () {
        show((index + 1) % views.length)
      }, STEP_MS)
    }

    var show = function (next) {
      index = next
      for (var v = 0; v < views.length; v++) views[v].hidden = v !== index
      for (var t = 0; t < tabs.length; t++) tabs[t].classList.toggle('is-active', t === index)
      for (var s = 0; s < switches.length; s++) {
        switches[s].classList.toggle('is-active', s === index)
        switches[s].setAttribute('aria-pressed', String(s === index))
      }
      restartBar()
      schedule()
    }

    var setPaused = function (value) {
      if (paused === value) return
      paused = value
      stage.classList.toggle('is-playing', playing())
      restartBar()
      schedule()
    }

    stage.classList.toggle('is-playing', playing())
    stage.addEventListener('mouseenter', function () {
      setPaused(true)
    })
    stage.addEventListener('mouseleave', function () {
      setPaused(false)
    })
    stage.addEventListener('focusin', function () {
      setPaused(true)
    })
    stage.addEventListener('focusout', function () {
      setPaused(false)
    })
    stage.addEventListener('click', function (event) {
      var button = event.target.closest('[data-screen-button]')
      if (button) show(Number(button.getAttribute('data-screen-button')))
    })
    schedule()
  }

  // --- main page: the premium sheet ----------------------------------------

  var premium = document.querySelector('[data-premium-modal]')
  if (premium) {
    var returnFocus = null

    var closePremium = function () {
      if (!premium.classList.contains('active')) return
      premium.classList.remove('active')
      if (returnFocus && returnFocus.focus) returnFocus.focus()
    }

    document.addEventListener('click', function (event) {
      if (event.target.closest('[data-premium-open]')) {
        returnFocus = document.activeElement
        premium.classList.add('active')
        window.requestAnimationFrame(function () {
          var primary = premium.querySelector('[data-premium-primary]')
          if (primary) primary.focus()
        })
        return
      }
      if (event.target.closest('[data-premium-close]')) closePremium()
    })

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closePremium()
    })
  }

  // --- main page: the building request form --------------------------------
  // The same checks as the app's BuildingRequestForm. With an endpoint set
  // (requestEndpoint in tools/site.config.json) it POSTs the request as JSON;
  // without one it opens an email to the contact address, filled in.

  var slot = document.querySelector('[data-request]')
  if (slot) {
    var form = slot.querySelector('form')
    var done = slot.querySelector('[data-request-done]')
    var formError = form.querySelector('[data-form-error]')
    var submit = form.querySelector('[type="submit"]')
    var submitLabel = submit.querySelector('[data-submit-label]')
    var submitText = submitLabel.textContent
    var msg = function (key) {
      return form.getAttribute('data-msg-' + key)
    }
    var phoneLength = Number(form.getAttribute('data-phone-length')) || 9
    var el = function (name) {
      return form.elements[name]
    }

    var showBox = function (box, text) {
      box.querySelector('p').textContent = text
      box.className = 'error-box ' + (text ? 'visible' : 'not-visible')
    }

    var setError = function (name, text) {
      var input = el(name)
      var box = document.getElementById(input.id + '-error')
      input.classList.toggle('input-error', !!text)
      if (text) {
        input.setAttribute('aria-invalid', 'true')
        input.setAttribute('aria-describedby', box.id)
      } else {
        input.removeAttribute('aria-invalid')
        input.removeAttribute('aria-describedby')
      }
      showBox(box, text)
      return !text
    }
    var hasError = function (name) {
      return el(name).getAttribute('aria-invalid') === 'true'
    }

    var checks = {
      name: function (v) {
        return setError('name', v.trim() === '' ? msg('required') : '')
      },
      address: function (v) {
        return setError('address', v.trim() === '' ? msg('required') : '')
      },
      role: function (v) {
        return setError('role', v === '' ? msg('required') : '')
      },
      phone: function (v) {
        if (v === '') return setError('phone', msg('required'))
        return setError('phone', v.length === phoneLength ? '' : msg('phone'))
      },
      flats: function (v) {
        if (v === '') return setError('flats', msg('required'))
        return setError('flats', Number(v) > 0 ? '' : msg('flats'))
      },
    }

    var digitsOnly = { phone: true, flats: true }

    form.addEventListener('input', function (event) {
      var input = event.target
      var name = input.name
      if (digitsOnly[name]) {
        var clean = input.value.replace(/\D/g, '')
        if (clean !== input.value) input.value = clean
      }
      if (checks[name] && hasError(name)) checks[name](input.value)
    })

    form.addEventListener('change', function (event) {
      var select = event.target
      if (select.tagName !== 'SELECT') return
      select.classList.toggle('placeholder-active', select.value === '')
      if (select.name === 'role') checks.role(select.value)
    })

    form.addEventListener(
      'blur',
      function (event) {
        var input = event.target
        var name = input.name
        if (!checks[name] || input.tagName === 'SELECT') return
        if (input.value.trim() !== '') checks[name](input.value)
      },
      true,
    )

    var optionText = function (select) {
      var option = select.options[select.selectedIndex]
      return option ? option.textContent : ''
    }
    var labelOf = function (name) {
      var label = form.querySelector('label[for="' + el(name).id + '"]')
      return label ? label.textContent : name
    }

    var send = function (request) {
      var endpoint = form.getAttribute('data-endpoint')
      if (endpoint) {
        return window
          .fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
          })
          .then(function (response) {
            return response.ok
          })
          .catch(function () {
            return false
          })
      }
      var lines = [
        labelOf('name') + ': ' + request.name,
        labelOf('phone') + ': ' + request.phone,
        labelOf('address') + ': ' + request.address,
        labelOf('role') + ': ' + optionText(el('role')),
        labelOf('flats') + ': ' + request.flats,
        labelOf('package') + ': ' + optionText(el('package')),
      ]
      if (request.comment) lines.push('', request.comment)
      window.location.href =
        'mailto:' +
        form.getAttribute('data-email') +
        '?subject=' +
        encodeURIComponent(form.getAttribute('data-subject') + ' · ' + request.address) +
        '&body=' +
        encodeURIComponent(lines.join('\n'))
      return Promise.resolve(true)
    }

    var setBusy = function (busy) {
      submit.disabled = busy
      submitLabel.textContent = busy ? submit.getAttribute('data-label-sending') : submitText
      var arrow = submit.querySelector('svg')
      if (arrow) arrow.style.display = busy ? 'none' : ''
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault()
      var results = ['name', 'phone', 'address', 'role', 'flats'].map(function (name) {
        return checks[name](el(name).value)
      })
      if (results.indexOf(false) >= 0) {
        var first = form.querySelector('[aria-invalid="true"]')
        if (first) first.focus()
        return
      }
      var comment = el('comment').value.trim()
      var request = {
        name: el('name').value.trim(),
        phone: el('phone').value,
        address: el('address').value.trim(),
        role: el('role').value,
        flats: el('flats').value,
        package: el('package').value,
        comment: comment || undefined,
        language: form.getAttribute('data-lang'),
      }
      setBusy(true)
      showBox(formError, '')
      send(request).then(function (ok) {
        setBusy(false)
        if (!ok) {
          showBox(formError, msg('failed'))
          return
        }
        var text = done.querySelector('[data-template]')
        text.textContent = text.getAttribute('data-template').split('{{phone}}').join(request.phone)
        form.hidden = true
        done.hidden = false
        done.focus()
      })
    })

    done.querySelector('[data-request-again]').addEventListener('click', function () {
      form.reset()
      el('role').classList.add('placeholder-active')
      ;['name', 'phone', 'address', 'role', 'flats'].forEach(function (name) {
        setError(name, '')
      })
      done.hidden = true
      form.hidden = false
      el('name').focus()
    })
  }

  // --- skip link -----------------------------------------------------------

  var skip = document.querySelector('.skip-link')
  if (skip) {
    skip.addEventListener('click', function (event) {
      var main = document.getElementById('main-content')
      if (!main) return
      event.preventDefault()
      main.setAttribute('tabindex', '-1')
      main.focus()
    })
  }
})()
