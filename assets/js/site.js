/* Endeal public pages - the little behaviour the static site needs:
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
