// Writes the static Endeal public pages: the main page, About us and the three
// legal documents, each in Georgian, English and Russian.
//
// The markup follows the redesigned components (Nav, Footer, MainPage,
// ContactSection, TosDocument, AboutUs) from the Endeal Pages Redesign, with
// one difference: this site has no running app, so every action that used to
// call a route is a link to the app instead. This is round 10 of the review.

const fs = require('fs')
const path = require('path')
const { icon } = require('./icons')
const { normalizeTos, renderBody, escapeHtml } = require('./tos')

const root = path.join(__dirname, '..')
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.config.json'), 'utf8'))

const LANGS = config.languages
const DEFAULT_LANG = config.defaultLanguage
const APP = config.appUrl.replace(/\/$/, '')
const SITE = (config.siteUrl || '').replace(/\/$/, '')
const YEAR = new Date().getFullYear()

/** The address the published policy names, used when the config sets none. */
const emailFromPolicy = () => {
  const text = fs.readFileSync(path.join(root, 'src', 'tos', 'en', 'privacy-policy.md'), 'utf8')
  const match = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)
  return match ? match[0].toLowerCase() : ''
}

const CONTACT = {
  email: process.env.ENDEAL_CONTACT_EMAIL || config.contactEmail || emailFromPolicy(),
  phoneDisplay: config.contactPhoneDisplay,
  phoneHref: config.contactPhoneHref,
  mapUrl: config.contactMapUrl,
}
if (!CONTACT.email) throw new Error('no contact address: set contactEmail in tools/site.config.json')

const LANG_NAMES = { ka: 'ქართული', en: 'English', ru: 'Русский' }
const HTML_LANG = { ka: 'ka', en: 'en', ru: 'ru' }
const OG_LOCALE = { ka: 'ka_GE', en: 'en_US', ru: 'ru_RU' }

// --- content tables, as in the redesign's MainPage and landing components ---

const HERO_POINTS = ['maintenance', 'payments', 'community']

// components/landing/AppShowcase.tsx
const SCREENS = [
  { key: 'home', icon: 'home' },
  { key: 'code', icon: 'key' },
  { key: 'building', icon: 'building' },
  { key: 'chats', icon: 'chat' },
]
const SHOWCASE_BARS = [42, 60, 36, 70, 52, 84, 64, 92]

// components/landing/HowItWorks.tsx
const PROCESS = [
  { key: 'request', icon: 'send' },
  { key: 'contact', icon: 'phone' },
  { key: 'study', icon: 'search' },
  { key: 'presentation', icon: 'presentation' },
  { key: 'agreement', icon: 'seal' },
  { key: 'join', icon: 'users' },
]
const REGISTER_STEPS = ['building', 'account', 'apartments', 'confirm']

// constants/services.ts
const SERVICE_LIST = [
  { key: 'lift', icon: 'elevator', warranty: true },
  { key: 'pump', icon: 'droplet', warranty: true },
  { key: 'lighting', icon: 'bulb', warranty: true },
  { key: 'cleaning', icon: 'sparkle', warranty: false },
  { key: 'cctv', icon: 'camera', warranty: true },
  { key: 'electrical', icon: 'bolt', warranty: true },
  { key: 'plumbing', icon: 'pipe', warranty: true },
  { key: 'yard', icon: 'tree', warranty: false },
  { key: 'lawn', icon: 'leaf', warranty: false },
  { key: 'barrier', icon: 'barrier', warranty: true },
  { key: 'security', icon: 'shield', warranty: false },
]
const ONE_OFF_WORKS = ['door', 'barrier', 'garage', 'parking', 'cameras', 'handyman']
const PACKAGES = [
  { key: 'econom', price: '35 ₾', fee: '7%', featured: false, features: ['door', 'access', 'budget', 'payments'] },
  { key: 'premium', price: '25 ₾', fee: '10%', featured: true, features: ['plus', 'install', 'assistant', 'handyman'] },
  { key: 'luxury', price: null, fee: null, featured: false, features: ['manager', 'assistant', 'repairs', 'legal'] },
]
const PREMIUM_APP_PRICE = '3 ₾'

// components/landing/PremiumModal.tsx
const PREMIUM_FEATURES = [
  { key: 'budget', icon: 'chart' },
  { key: 'oneClick', icon: 'key' },
  { key: 'code4', icon: 'hash' },
  { key: 'qr', icon: 'qr' },
  { key: 'meeting', icon: 'presentation' },
  { key: 'groups', icon: 'chat' },
  { key: 'neighbours', icon: 'users' },
  { key: 'polls', icon: 'ballot' },
]

// constants/apps.ts: placeholders (the stores' home pages) until the app is published.
const APPS = { appStore: config.appStoreUrl, googlePlay: config.googlePlayUrl }

const SOLUTIONS = ['decisions', 'expenses', 'chairpersons', 'signatures', 'communication', 'maintenance']

const PHONE_LENGTH = 9

const PAGES = [
  { id: 'main', file: 'index.html' },
  { id: 'about-us', file: 'about-us.html', doc: 'about-us', kind: 'company', titleKey: 'about-us-title' },
  { id: 'site-usage', file: 'site-usage.html', doc: 'site-usage', kind: 'legal', titleKey: 'tos.site.usage.label' },
  {
    id: 'privacy-policy',
    file: 'privacy-policy.html',
    doc: 'privacy-policy',
    kind: 'legal',
    titleKey: 'tos.privacy.policy.label',
  },
  {
    id: 'data-protection',
    file: 'data-protection.html',
    doc: 'data-protection',
    kind: 'legal',
    titleKey: 'tos.data.protection.label',
  },
]

const LEGAL_DOCS = [
  { id: 'site-usage', file: 'site-usage.html', labelKey: 'tos.site.usage.label' },
  { id: 'privacy-policy', file: 'privacy-policy.html', labelKey: 'tos.privacy.policy.label' },
  { id: 'data-protection', file: 'data-protection.html', labelKey: 'tos.data.protection.label' },
]

// --- strings ----------------------------------------------------------------

const strings = {}
for (const lng of LANGS) {
  strings[lng] = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', `strings-${lng}.json`), 'utf8'))
}

const pluralForm = (lng, count) => {
  if (lng === 'ru') {
    const mod100 = count % 100
    const mod10 = count % 10
    if (mod100 >= 11 && mod100 <= 14) return 'many'
    if (mod10 === 1) return 'one'
    if (mod10 >= 2 && mod10 <= 4) return 'few'
    return 'many'
  }
  return count === 1 ? 'one' : 'other'
}

const makeT = (lng) => {
  const table = strings[lng]
  const fill = (text, values) =>
    text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name) => (name in values ? String(values[name]) : ''))

  const t = (key, values = {}) => {
    const value = table[key]
    if (value === undefined) throw new Error(`missing string ${key} (${lng})`)
    return escapeHtml(fill(value, values))
  }
  t.count = (key, count) => {
    const form = pluralForm(lng, count)
    const value = table[`${key}_${form}`] ?? table[`${key}_other`] ?? table[key]
    if (value === undefined) throw new Error(`missing plural ${key} (${lng})`)
    return escapeHtml(fill(value, { count }))
  }
  return t
}

// --- little helpers ---------------------------------------------------------

const skyline = fs.readFileSync(path.join(root, 'src', 'partials', 'skyline.svg'), 'utf8').trim()

const renderSkyline = (className, label) =>
  skyline
    .replace('__CLASS__', className)
    .replace('__A11Y__', label ? ` role="img" aria-label="${escapeHtml(label)}"` : ' aria-hidden="true"')

/** Paths are written relative to the page, so the site works under any base. */
const paths = (lng) => {
  const up = lng === DEFAULT_LANG ? '' : '../'
  return {
    asset: `${up}assets/`,
    page: (file) => file,
    other: (target, file) => `${up}${target === DEFAULT_LANG ? '' : `${target}/`}${file}`,
  }
}

const absoluteUrl = (lng, file) => {
  if (!SITE) return ''
  const dir = lng === DEFAULT_LANG ? '' : `${lng}/`
  return `${SITE}/${dir}${file === 'index.html' ? '' : file}`
}

// --- nav --------------------------------------------------------------------

const navLinks = (t, p, pageId) => [
  { key: 'home', href: p.page('index.html'), label: t('nav.home'), current: pageId === 'main' },
  { key: 'services', href: `${p.page('index.html')}#services`, label: t('nav.services') },
  { key: 'packages', href: `${p.page('index.html')}#packages`, label: t('nav.packages') },
  { key: 'app', href: `${p.page('index.html')}#app`, label: t('nav.app') },
  { key: 'about', href: p.page('about-us.html'), label: t('nav.about.us'), current: pageId === 'about-us' },
  { key: 'contact', href: `${p.page('index.html')}#contact`, label: t('nav.contact') },
]

const renderNav = (lng, t, p, page) => {
  const links = navLinks(t, p, page.id)
  const center = links
    .map((link) => `          <a href="${link.href}"${link.current ? ' aria-current="page"' : ''}>${link.label}</a>`)
    .join('\n')

  const languageItems = LANGS.map((target) => {
    const href = p.other(target, page.file)
    const current = target === lng ? ' aria-current="true"' : ''
    return (
      `                <li><a class="nav-lang-item" href="${href}" hreflang="${HTML_LANG[target]}" lang="${HTML_LANG[target]}"${current}>` +
      `<img src="${p.asset}images/flags/flag-${target}.svg" alt=""><p>${LANG_NAMES[target]}</p></a></li>`
    )
  }).join('\n')

  const menuItems = [
    ...links.map((link) => `                <li><a href="${link.href}">${link.label}</a></li>`),
    `                <li><a href="${APP}/register">${t('register.label')}</a></li>`,
  ].join('\n')

  return `      <nav class="site-nav" aria-label="${t('nav.label')}">
        <a class="skip-link" href="#main-content">${t('nav.skip')}</a>
        <div class="nav-container">
          <div class="nav-left">
            <a class="nav-logo" href="${p.page('index.html')}" aria-label="${t('nav.logo')}"><img src="${p.asset}images/Enddeal-gold.svg" alt=""></a>
          </div>
          <div class="nav-center">
${center}
          </div>
          <div class="nav-right">
            <div class="nav-right-buttons">
              <div class="dropdown-container" data-dropdown>
                <button class="dropdown-button" type="button" style="background-color: transparent" aria-expanded="false" aria-label="${t('nav.language')}" data-dropdown-button>
                  <img class="nav-lang-flag" src="${p.asset}images/flags/flag-${lng}.svg" alt="">
                </button>
                <ul class="dropdown-menu dropdown-menu-right" style="top: 110%; left: auto; right: 0" data-dropdown-menu hidden>
${languageItems}
                </ul>
              </div>
              <button class="nav-theme-toggle" type="button" data-theme-toggle aria-label="${t('nav.theme.dark')}" data-label-dark="${t('nav.theme.dark')}" data-label-light="${t('nav.theme.light')}">
                <span class="theme-icon theme-icon-to-dark">${icon('moon', 20)}</span>
                <span class="theme-icon theme-icon-to-light">${icon('sun', 20)}</span>
              </button>
              <div class="nav-auth-buttons">
                <a class="as-button nav-login-button" href="${APP}/">${t('login.label')}</a>
                <a class="as-button nav-register-button" href="${APP}/register">${t('register.label')}</a>
              </div>
            </div>
            <div class="nav-menu">
              <div class="dropdown-container" data-dropdown>
                <button class="dropdown-button" type="button" style="background-color: transparent" aria-expanded="false" aria-label="${t('nav.menu')}" data-dropdown-button>
                  <span class="nav-right-options-container" aria-hidden="true"><span></span><span></span><span></span></span>
                </button>
                <ul class="dropdown-menu dropdown-menu-right" style="top: 110%; left: auto; right: 0" data-dropdown-menu hidden>
${menuItems}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div class="nav-border-container"></div>
      </nav>`
}

// --- footer -----------------------------------------------------------------

const footerSection = (id, title, rows, open) => `            <div class="footer-section">
              <h2 class="footer-section-heading"><button type="button" class="footer-section-title" aria-expanded="${open}" aria-controls="footer-list-${id}" data-footer-toggle>${title}<span class="footer-section-arrow" aria-hidden="true">${
  open ? '▴' : '▾'
}</span></button></h2>
              <div id="footer-list-${id}" class="footer-list-container${open ? ' open' : ' collapsed'}">
${rows.map((row) => `                ${row}`).join('\n')}
              </div>
            </div>`

const renderFooter = (lng, t, p) => {
  const company = [
    `<a href="${p.page('about-us.html')}">${t('nav.about.us')}</a>`,
    `<a href="${p.page('index.html')}#services">${t('nav.services')}</a>`,
    `<a href="${p.page('index.html')}#packages">${t('nav.packages')}</a>`,
    `<a href="${p.page('index.html')}#app">${t('nav.app')}</a>`,
    `<a href="${p.page('index.html')}#contact">${t('nav.contact')}</a>`,
  ]
  const account = [`<a href="${APP}/">${t('login.label')}</a>`, `<a href="${APP}/register">${t('register.label')}</a>`]
  const legal = LEGAL_DOCS.map((doc) => `<a href="${p.page(doc.file)}">${t(doc.labelKey)}</a>`)
  const contact = [
    `<a href="mailto:${CONTACT.email}">${icon('mail', 16)}${CONTACT.email}</a>`,
    `<a href="${CONTACT.phoneHref}">${icon('phone', 16)}${CONTACT.phoneDisplay}</a>`,
    `<a href="${CONTACT.mapUrl}" target="_blank" rel="noopener noreferrer">${icon('pin', 16)}${t('address')}</a>`,
  ]

  return `      <footer class="site-footer">
        <div class="footer-inner">
          <div class="footer-brand">
            <a class="logo-container" href="${p.page('index.html')}" aria-label="${t('nav.logo')}">
              <img src="${p.asset}images/Endeal-gold-no-flag-no-title.svg" alt="">
              <img class="title-img" src="${p.asset}images/enddeal-title-white.svg" alt="">
            </a>
            <p class="footer-tagline">${t('footer.tagline')}</p>
          </div>
          <div class="footer-columns">
${footerSection('company', t('footer.nav.label'), company, false)}
${footerSection('account', t('footer.account.label'), account, false)}
${footerSection('legal', t('footer.legal.label'), legal, false)}
${footerSection('contact', t('footer.contact.label'), contact, true)}
          </div>
        </div>
        <div class="footer-bottom"><p>${t('footer.copyright', { year: YEAR })}</p></div>
      </footer>`
}

// --- the request form (components/landing/BuildingRequestForm.tsx) -----------
// The markup of the app's Input / InputSelect / ErrorBox; assets/js/site.js
// checks the fields the same way and sends the request.

const field = ({ id, type, label, placeholder = '', maxLength = '', inputMode = '', autoComplete = '', name }) => {
  const attrs = [
    `id="${id}"`,
    `type="${type}"`,
    `class="text-input"`,
    `name="${name}"`,
    placeholder ? `placeholder="${placeholder}"` : '',
    maxLength ? `maxlength="${maxLength}"` : '',
    inputMode ? `inputmode="${inputMode}"` : '',
    autoComplete ? `autocomplete="${autoComplete}"` : '',
  ]
    .filter(Boolean)
    .join(' ')
  return `                <div>
                  <div class="${type}">
                    <label for="${id}">${label}</label>
                    <input ${attrs}>
                  </div>
                  <div id="${id}-error" class="error-box not-visible" style="margin-top: -10px"><p></p></div>
                </div>`
}

const select = ({ id, label, name, options, value }) => `                <div class="request-field">
                  <label for="${id}">${label}</label>
                  <div class="select-wrapper">
                    <select id="${id}" name="${name}"${value === '' ? ' class="placeholder-active"' : ''}>
${options
  .map(
    (op) =>
      `                      <option value="${op.value}"${op.placeholder ? ' disabled' : ''}${op.value === value ? ' selected' : ''}>${op.text}</option>`,
  )
  .join('\n')}
                    </select>
                  </div>
                  <div id="${id}-error" class="error-box not-visible"><p></p></div>
                </div>`

const renderRequestForm = (lng, t, p) => {
  const id = 'request'
  const roles = [
    { value: '', text: t('home.request.rolePlaceholder'), placeholder: true },
    { value: 'resident', text: t('home.request.roles.resident') },
    { value: 'chair', text: t('home.request.roles.chair') },
    { value: 'other', text: t('home.request.roles.other') },
  ]
  const packages = [
    { value: 'unsure', text: t('home.request.packages.unsure') },
    ...PACKAGES.map((pkg) => ({ value: pkg.key, text: t(`home.packages.${pkg.key}.name`) })),
  ]
  const data = [
    ['endpoint', config.requestEndpoint || ''],
    ['email', CONTACT.email],
    ['lang', lng],
    ['phone-length', PHONE_LENGTH],
    ['msg-required', t('home.request.errors.required')],
    ['msg-phone', t('home.request.errors.phone')],
    ['msg-flats', t('home.request.errors.flats')],
    ['msg-failed', t('home.request.errors.failed')],
    ['subject', t('home.request.title')],
  ]
    .map(([k, v]) => ` data-${k}="${v}"`)
    .join('')

  return `            <div class="request-slot" data-request>
              <form id="${id}" class="request-card request-form" novalidate aria-labelledby="${id}-title"${data}>
                <div class="request-head">
                  <span class="home-icon home-icon-sm">${icon('send', 20)}</span>
                  <div>
                    <h3 id="${id}-title">${t('home.request.title')}</h3>
                    <p>${t('home.request.lead')}</p>
                  </div>
                </div>
                <div class="error-box not-visible" data-form-error><p></p></div>
                <div class="request-pair">
${field({ id: `${id}-name`, name: 'name', type: 'text', label: t('home.request.name'), autoComplete: 'name' })}
${field({
  id: `${id}-phone`,
  name: 'phone',
  type: 'tel',
  label: t('home.request.phone'),
  placeholder: '5XX XX XX XX',
  maxLength: PHONE_LENGTH,
  inputMode: 'tel',
  autoComplete: 'tel-national',
})}
                </div>
${field({
  id: `${id}-address`,
  name: 'address',
  type: 'text',
  label: t('home.request.address'),
  placeholder: t('home.request.addressPlaceholder'),
  autoComplete: 'street-address',
})}
                <div class="request-pair">
${select({ id: `${id}-role`, name: 'role', label: t('home.request.role'), options: roles, value: '' })}
${field({ id: `${id}-flats`, name: 'flats', type: 'text', label: t('home.request.flats'), maxLength: 4, inputMode: 'numeric' })}
                </div>
${select({ id: `${id}-package`, name: 'package', label: t('home.request.package'), options: packages, value: 'unsure' })}
                <div class="request-field">
                  <label for="${id}-comment">${t('home.request.comment')}</label>
                  <textarea id="${id}-comment" name="comment" rows="3"></textarea>
                </div>
                <button type="submit" class="request-submit" data-label-sending="${t('home.request.sending')}"><span data-submit-label>${t('home.request.submit')}</span>${icon('arrow-right', 18)}</button>
                <p class="request-consent">${t('home.request.consent')} <a href="${p.page('privacy-policy.html')}">${t('tos.privacy.policy.label')}</a></p>
              </form>
              <div class="request-card request-done" role="status" tabindex="-1" hidden data-request-done>
                <span class="request-done-icon">${icon('check', 30)}</span>
                <h3>${t('home.request.success.title')}</h3>
                <p data-template="${t('home.request.success.text', { phone: '{{phone}}' })}"></p>
                <ol class="request-next">
                  <li class="is-done">${t('home.how.process.request.title')}</li>
                  <li>${t('home.how.process.contact.title')}</li>
                  <li>${t('home.how.process.study.title')}</li>
                </ol>
                <button type="button" class="button-white home-cta-secondary" data-request-again>${t('home.request.again')}</button>
              </div>
            </div>`
}

// --- the contact section (components/landing/ContactSection.tsx) ------------
// On the main page it shows the request form beside the contacts; the app
// advert it can end with (showApp) is off there.

const renderContactSection = (lng, t, p) => `        <section id="contact" class="home-section home-contact" aria-labelledby="contact-title">
          <div class="home-container">
            <header class="home-section-head">
              <h2 id="contact-title">${t('home.contact.title')}</h2>
              <p class="home-section-lead">${t('home.contact.lead')}</p>
            </header>
            <div class="home-contact-layout">
${renderRequestForm(lng, t, p)}
              <ul class="home-contact-grid home-contact-stack">
                <li><a class="home-contact-card" href="mailto:${CONTACT.email}">
                  <span class="home-icon home-icon-sm">${icon('mail', 20)}</span>
                  <span class="home-contact-label">${t('home.contact.email')}</span>
                  <span class="home-contact-value">${CONTACT.email}</span>
                </a></li>
                <li><a class="home-contact-card" href="${CONTACT.phoneHref}">
                  <span class="home-icon home-icon-sm">${icon('phone', 20)}</span>
                  <span class="home-contact-label">${t('home.contact.phone')}</span>
                  <span class="home-contact-value">${CONTACT.phoneDisplay}</span>
                </a></li>
                <li><a class="home-contact-card" href="${CONTACT.mapUrl}" target="_blank" rel="noopener noreferrer">
                  <span class="home-icon home-icon-sm">${icon('pin', 20)}</span>
                  <span class="home-contact-label">${t('home.contact.office')}</span>
                  <span class="home-contact-value">${t('address')}</span>
                  <span class="home-contact-more">${t('home.contact.map')}${icon('external', 14)}<span class="home-sr-only"> ${t('home.contact.newTab')}</span></span>
                </a></li>
              </ul>
            </div>
          </div>
        </section>`

// --- the app advert (components/landing/AppShowcase.tsx) --------------------
// All four phone screens are in the page; site.js shows one at a time and
// moves on every few seconds, pausing while the pointer or focus is on it.

const renderStores = (t, className) => {
  const newTab = t('home.contact.newTab')
  const stores = [
    { key: 'appStore', href: APPS.appStore, lead: t('home.app.appStoreLead'), name: 'App Store' },
    { key: 'googlePlay', href: APPS.googlePlay, lead: t('home.app.googlePlayLead'), name: 'Google Play' },
  ]
  return `              <ul class="home-stores ${className}">
${stores
  .map(
    (store) => `                <li><a class="home-store" href="${store.href}" target="_blank" rel="noopener noreferrer">
                  ${icon('download', 22)}
                  <span class="home-store-text"><small>${store.lead}</small><strong>${store.name}</strong></span>
                  <span class="home-sr-only"> ${newTab}</span>
                </a></li>`,
  )
  .join('\n')}
              </ul>`
}

const renderScreen = (t, key) => {
  switch (key) {
    case 'home':
      return `<div class="asv-head"><strong>${t('home.cabinet.mock.budgetTitle')}</strong><span>${YEAR}</span></div>
                      <div class="asv-card asv-bars">${SHOWCASE_BARS.map(
                        (h, i) =>
                          `<span style="height: ${h}%; animation-delay: ${i * 60}ms"${i === SHOWCASE_BARS.length - 1 ? ' class="is-peak"' : ''}></span>`,
                      ).join('')}</div>
                      <div class="asv-card asv-row"><span class="asv-tag is-success">${t('home.cabinet.mock.paid')}</span><strong>${t('home.cabinet.mock.paymentTitle')}</strong></div>
                      <div class="asv-card asv-row asv-notice"><span class="asv-notice-icon">${icon('elevator', 16)}</span><span class="asv-notice-text"><small>${t('home.app.screen.notice')}</small><strong>${t('home.app.screen.msg1')}</strong></span></div>
                      <div class="asv-pill">${icon('wallet', 16)}${t('home.app.screen.topUp')}</div>`
    case 'code':
      return `<div class="asv-head"><strong>${t('home.app.screen.code')}</strong></div>
                      <div class="asv-code">${Array.from({ length: 8 }, (_, i) => `<span style="animation-delay: ${i * 90}ms">•</span>`).join('')}</div>
                      <p class="asv-note">${t('home.app.screen.valid')}</p>
                      <div class="asv-card asv-row asv-locked">${icon('qr', 18)}<strong>${t('home.app.screen.qr')}</strong><span class="asv-tag">${t('home.app.premium')}</span></div>`
    case 'building':
      return `<div class="asv-head"><strong>${t('home.app.screen.building')}</strong></div>
                      <div class="asv-card"><span class="asv-tag">${t('home.cabinet.mock.pollTag')}</span><strong class="asv-title">${t('home.cabinet.mock.pollTitle')}</strong><span class="asv-progress"><span></span></span><small>${t('home.cabinet.mock.pollProgress')}</small></div>
                      <div class="asv-card asv-row"><span class="asv-avatars"><span></span><span></span><span></span><span></span></span><strong>${t('home.cabinet.mock.neighbours')}</strong></div>`
    case 'chats':
      return `<div class="asv-head"><strong>${t('home.app.screen.chats')}</strong></div>
                      <div class="asv-chat">
                        <p class="asv-bubble is-other"><small>${t('home.app.screen.manager')}</small>${t('home.app.screen.msg1')}</p>
                        <p class="asv-bubble is-own">${t('home.app.screen.msg2')}</p>
                        <p class="asv-bubble is-other is-typing"><span></span><span></span><span></span></p>
                      </div>`
    default:
      throw new Error(`unknown screen ${key}`)
  }
}

const renderAppShowcase = (t) => `        <section id="app" class="app-show" aria-labelledby="app-show-title">
          <div class="home-container app-show-grid">
            <div class="app-show-copy">
              <p class="app-show-eyebrow"><span class="app-show-pulse" aria-hidden="true"></span>${t('home.app.eyebrow')}</p>
              <h2 id="app-show-title">${t('home.app.title')}</h2>
              <p class="app-show-lead">${t('home.app.lead2')}</p>
${renderStores(t, 'app-show-stores')}
              <div class="app-show-premium">
                <span class="app-show-premium-icon">${icon('star', 20)}</span>
                <div class="app-show-premium-text">
                  <p class="app-show-premium-title">${t('home.app.premium')}</p>
                  <p>${t('home.app.premiumLine')}</p>
                </div>
                <div class="app-show-premium-actions">
                  <button type="button" class="app-show-subscribe" data-premium-open>${t('home.app.subscribe')}</button>
                  <button type="button" class="app-show-compare" data-premium-open>${t('home.app.compare')}</button>
                </div>
              </div>
            </div>
            <div class="app-show-stage is-playing" data-showcase>
              <div class="app-show-phone" aria-hidden="true">
                <div class="app-show-screen" data-theme="light">
${SCREENS.map(
  (s, i) => `                  <div class="app-show-view app-show-view-${s.key}" data-screen="${s.key}"${i === 0 ? '' : ' hidden'}>
                      ${renderScreen(t, s.key)}
                  </div>`,
).join('\n')}
                  <div class="asv-tabs">${SCREENS.map((s, i) => `<span${i === 0 ? ' class="is-active"' : ''}>${icon(s.icon, 18)}</span>`).join('')}</div>
                </div>
              </div>
              <div class="app-show-switch" role="group" aria-label="${t('home.app.screensLabel')}">
${SCREENS.map(
  (s, i) =>
    `                <button type="button" aria-pressed="${i === 0}"${i === 0 ? ' class="is-active"' : ''} data-screen-button="${i}"><span class="app-show-switch-bar" aria-hidden="true"><span></span></span>${t(`home.app.tabs.${s.key}`)}</button>`,
).join('\n')}
              </div>
            </div>
          </div>
        </section>`

// --- the premium sheet (components/landing/PremiumModal.tsx) ----------------
// Nobody is logged in on the static site, so its button goes to the app's
// login, as the app's own sheet does for a logged-out visitor.

const renderPremiumModal = (t) => `      <div class="modal-layout-overlay modal-layout-center" data-premium-modal>
        <div class="modal-sheet-container" role="dialog" aria-modal="true" aria-labelledby="premium-title">
          <div class="modal-sheet-header">
            <h2 id="premium-title">${t('home.premium.title')}</h2>
            <button type="button" class="modal-close-x" aria-label="${t('home.premium.later')}" data-premium-close>×</button>
          </div>
          <div class="modal-scrollable-body">
            <div class="premium-hero">
              <span class="premium-hero-icon">${icon('star', 26)}</span>
              <div>
                <p class="premium-price">${PREMIUM_APP_PRICE} <span>${t('home.app.per')}</span></p>
                <p class="premium-lead">${t('home.premium.lead')}</p>
              </div>
            </div>
            <ul class="premium-features">
${PREMIUM_FEATURES.map(
  (f) =>
    `              <li><span class="premium-feature-icon">${icon(f.icon, 18)}</span>${t(`home.premium.features.${f.key}`)}</li>`,
).join('\n')}
            </ul>
            <p class="premium-free">${icon('check', 18)}${t('home.premium.free')}</p>
          </div>
          <div class="modal-sheet-footer">
            <div class="premium-footer">
              <p class="premium-login-note">${t('home.premium.loginNote')}</p>
              <div class="premium-actions">
                <button type="button" class="button-white premium-later" data-premium-close>${t('home.premium.later')}</button>
                <a class="as-button premium-subscribe" href="${APP}/" data-premium-primary>${t('home.premium.loginToSubscribe')}</a>
              </div>
            </div>
          </div>
        </div>
      </div>`

// --- the main page (pages/MainPage.tsx) --------------------------------------

const renderMain = (lng, t, p) => {
  const points = HERO_POINTS.map(
    (key) => `              <li><span class="home-check">${icon('check', 14)}</span>${t(`home.hero.points.${key}`)}</li>`,
  ).join('\n')

  const process = PROCESS.map((step, index) => {
    const extra =
      step.key === 'agreement'
        ? `
                  <span class="how-code" aria-hidden="true">${icon('hash', 16)}<span>${t('home.how.codeSample')}</span><span class="how-code-dots">• • • • • •</span></span>`
        : step.key === 'join'
          ? `
                  <ol class="how-register" aria-label="${t('home.how.registerSteps')}">
${REGISTER_STEPS.map((key, i) => `                    <li><span>${i + 1}</span>${t(`home.how.register.${key}`)}</li>`).join('\n')}
                  </ol>`
          : ''
    return `              <li class="how-step${step.key === 'agreement' ? ' is-key' : ''}">
                <span class="how-step-marker" aria-hidden="true"><span class="how-step-number">${String(index + 1).padStart(2, '0')}</span></span>
                <div class="how-step-card">
                  <span class="home-icon home-icon-sm">${icon(step.icon, 20)}</span>
                  <h3>${t(`home.how.process.${step.key}.title`)}</h3>
                  <p>${t(`home.how.process.${step.key}.text`)}</p>${extra}
                </div>
              </li>`
  }).join('\n')

  const services = SERVICE_LIST.map(
    (service) => `              <li class="services-card">
                <span class="home-icon home-icon-sm">${icon(service.icon, 20)}</span>
                <div class="services-card-body">
                  <h3>${t(`home.services.list.${service.key}.title`)}</h3>
                  <p>${t(`home.services.list.${service.key}.text`)}</p>${
                    service.warranty ? `\n                  <span class="services-tag">${t('home.services.warranty')}</span>` : ''
                  }
                </div>
              </li>`,
  ).join('\n')

  const oneOff = ONE_OFF_WORKS.map(
    (key) => `                <li>${icon('check', 16)}${t(`home.services.oneOff.${key}`)}</li>`,
  ).join('\n')

  const packages = PACKAGES.map((pkg) => {
    const price = pkg.price
      ? `<strong>${pkg.price}</strong><span>${t('home.packages.per')}</span>`
      : `<strong class="packages-price-text">${t('home.packages.individual')}</strong><span>${t('home.packages.luxury.per')}</span>`
    const fee = pkg.fee
      ? `\n                <p class="packages-fee">${t('home.packages.fee')} <strong>${pkg.fee}</strong></p>`
      : ''
    const features = pkg.features
      .map((f) =>
        f === 'plus'
          ? `                  <li class="is-plus">${t(`home.packages.${pkg.key}.features.${f}`)}</li>`
          : `                  <li>${icon('check', 18)}${t(`home.packages.${pkg.key}.features.${f}`)}</li>`,
      )
      .join('\n')
    const cta = pkg.featured ? 'as-button home-cta-primary packages-cta' : 'as-button button-white home-cta-secondary packages-cta'
    return `              <article class="packages-card packages-${pkg.key}" aria-labelledby="pkg-${pkg.key}">
                <h3 id="pkg-${pkg.key}">${t(`home.packages.${pkg.key}.name`)}</h3>
                <p class="packages-tagline">${t(`home.packages.${pkg.key}.tagline`)}</p>
                <div class="packages-price">${price}</div>${fee}
                <ul>
${features}
                </ul>
                <a class="${cta}" href="#request" data-go-request>${t('home.packages.cta')}</a>
              </article>`
  }).join('\n')

  const solutions = SOLUTIONS.map(
    (key) => `              <li>
                <span class="home-solution-problem">${t(`home.why.items.${key}.problem`)}</span>
                <span class="home-solution-arrow" aria-hidden="true">${icon('arrow-right', 16)}</span>
                <span class="home-solution-fix">${t(`home.why.items.${key}.solution`)}</span>
              </li>`,
  ).join('\n')

  return `      <main id="main-content" class="home">
        <section class="home-hero" aria-labelledby="home-hero-title">
          <div class="home-container home-hero-grid">
            <div class="home-hero-copy">
              <p class="home-eyebrow">${t('home.hero.eyebrow')}</p>
              <h1 id="home-hero-title" class="home-hero-title">${t('home.hero.title')}</h1>
              <p class="home-hero-lead">${t('home.hero.lead')}</p>
              <div class="home-hero-actions">
                <a class="as-button home-cta-primary" href="#request" data-go-request>${t('home.hero.request')}${icon('arrow-right', 18)}</a>
                <a class="as-button button-white home-cta-secondary" href="#how-it-works">${t('home.hero.how')}</a>
              </div>
              <div class="home-hero-links">
                <p>${t('home.hero.hasCode')} <a class="home-text-link" href="${APP}/register">${t('home.hero.register')}</a></p>
                <p>${t('home.hero.registered')} <a class="home-text-link" href="${APP}/">${t('home.hero.login')}</a></p>
              </div>
            </div>
            <div class="home-hero-art">
              ${renderSkyline('home-hero-skyline', 'EndDeal')}
            </div>
          </div>
          <div class="home-container">
            <ul class="home-hero-points">
${points}
            </ul>
          </div>
        </section>

${renderAppShowcase(t)}

        <section id="how-it-works" class="home-section how" aria-labelledby="how-title">
          <div class="home-container">
            <header class="home-section-head">
              <p class="home-eyebrow">${t('home.how.eyebrow')}</p>
              <h2 id="how-title">${t('home.how.title')}</h2>
              <p class="home-section-lead">${t('home.how.lead')}</p>
            </header>
            <ol class="how-process">
${process}
            </ol>
            <div class="how-paths">
              <div class="how-path">
                <span class="home-icon">${icon('send')}</span>
                <div>
                  <h3>${t('home.how.pathNew.title')}</h3>
                  <p>${t('home.how.pathNew.text')}</p>
                </div>
                <a class="as-button home-cta-primary" href="#request" data-go-request>${t('home.hero.request')}${icon('arrow-right', 18)}</a>
              </div>
              <div class="how-path how-path-alt">
                <span class="home-icon">${icon('key')}</span>
                <div>
                  <h3>${t('home.how.pathCode.title')}</h3>
                  <p>${t('home.how.pathCode.text')}</p>
                </div>
                <a class="as-button button-white home-cta-secondary" href="${APP}/register">${t('home.how.start')}</a>
              </div>
            </div>
          </div>
        </section>

        <section id="services" class="home-section home-section-muted services" aria-labelledby="services-title">
          <div class="home-container">
            <header class="home-section-head home-section-head-start services-head">
              <div>
                <p class="home-eyebrow">${t('home.services.eyebrow')}</p>
                <h2 id="services-title">${t('home.services.title')}</h2>
                <p class="home-section-lead">${t('home.services.lead')}</p>
              </div>
              <p class="services-legend"><span class="services-tag">${t('home.services.warranty')}</span>${t('home.services.warrantyNote')}</p>
            </header>
            <ul class="services-grid">
${services}
            </ul>
            <div class="services-oneoff">
              <h3>${t('home.services.oneOffTitle')}</h3>
              <ul>
${oneOff}
              </ul>
            </div>
          </div>
        </section>

        <section id="packages" class="home-section packages" aria-labelledby="packages-title">
          <div class="home-container">
            <header class="home-section-head">
              <p class="home-eyebrow">${t('home.packages.eyebrow')}</p>
              <h2 id="packages-title">${t('home.packages.title')}</h2>
              <p class="home-section-lead">${t('home.packages.lead')}</p>
            </header>
            <div class="packages-grid">
${packages}
            </div>
            <p class="packages-note">${t('home.packages.note')}</p>
          </div>
        </section>

        <section id="why" class="home-section home-section-dark" aria-labelledby="why-title">
          <div class="home-container home-why-grid">
            <header class="home-section-head home-section-head-start">
              <p class="home-eyebrow">${t('home.why.eyebrow')}</p>
              <h2 id="why-title">${t('home.why.title')}</h2>
              <p class="home-section-lead">${t('home.why.lead')}</p>
            </header>
            <ul class="home-solutions">
${solutions}
            </ul>
          </div>
        </section>

${renderContactSection(lng, t, p)}
      </main>`
}

// --- documents (about us, legal) --------------------------------------------

const readDoc = (lng, name) => {
  const file = path.join(root, 'src', 'tos', lng, `${name}.md`)
  const fallback = path.join(root, 'src', 'tos', 'en', `${name}.md`)
  return normalizeTos(fs.readFileSync(fs.existsSync(file) ? file : fallback, 'utf8'))
}

const renderToc = (doc, indent) =>
  [
    `${indent}<ol class="doc-toc-list">`,
    ...doc.headings.map((h) => `${indent}  <li><a href="#${h.id}">${escapeHtml(h.text)}</a></li>`),
    `${indent}</ol>`,
  ].join('\n')

const renderAboutCard = (t, p) => `            <div class="about-card">
              ${renderSkyline('about-card-mark')}
              <div class="about-card-name">
                <strong>EndDeal LLC</strong>
                <span>შპს ენდეალი</span>
              </div>
              <ul class="about-card-contact">
                <li>${icon('mail', 18)}<a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
                <li>${icon('phone', 18)}<a href="${CONTACT.phoneHref}">${CONTACT.phoneDisplay}</a></li>
                <li>${icon('pin', 18)}<a href="${CONTACT.mapUrl}" target="_blank" rel="noopener noreferrer">${t('address')}</a></li>
              </ul>
              <div class="about-card-actions">
                <a class="as-button" href="${APP}/register">${t('home.hero.register')}</a>
                <a class="as-button button-white" href="${p.page('index.html')}#services">${t('about.services')}</a>
              </div>
            </div>`

const renderDoc = (lng, t, p, page) => {
  const doc = readDoc(lng, page.doc)
  const isLegal = page.kind === 'legal'
  const title = t(page.titleKey)
  const showContents = isLegal && doc.headings.length > 1
  const sections = t.count('tos.sections', doc.headings.length)

  const aside = isLegal
    ? showContents
      ? `            <nav class="doc-toc" aria-label="${t('tos.contents')}">
              <p class="doc-toc-title">${t('tos.contents')}</p>
${renderToc(doc, '              ')}
            </nav>`
      : ''
    : renderAboutCard(t, p)

  const updated = isLegal && doc.updated ? `\n              <p class="doc-updated">${escapeHtml(doc.updated)}</p>` : ''
  const meta = isLegal
    ? `\n              <p class="doc-meta"><span>${t.count('tos.readingTime', doc.minutes)}</span>${
        doc.headings.length > 1 ? `<span>${sections}</span>` : ''
      }</p>`
    : ''

  const mobileToc = showContents
    ? `            <details class="doc-toc-mobile">
              <summary>${t('tos.contents')}<span>${sections}</span></summary>
${renderToc(doc, '              ')}
            </details>
`
    : ''

  const aboutNext =
    page.id === 'about-us'
      ? `
            <section class="about-next" aria-labelledby="about-next-title">
              <h2 id="about-next-title">${t('about.next.title')}</h2>
              <p>${t('about.next.text')}</p>
              <a class="as-button button-white" href="${p.page('index.html')}#how-it-works">${t('home.hero.how')}${icon('arrow-right', 16)}</a>
            </section>`
      : ''

  const related = isLegal
    ? `
            <div class="doc-footer">
              <p class="doc-footer-title">${t('tos.related')}</p>
              <ul class="doc-related">
${LEGAL_DOCS.filter((d) => d.id !== page.id)
  .map(
    (d) =>
      `                <li><a href="${p.page(d.file)}">${icon('receipt', 18)}<span>${t(d.labelKey)}</span>${icon('arrow-right', 16)}</a></li>`,
  )
  .join('\n')}
              </ul>
              <a class="doc-top" href="#top">${t('tos.backToTop')}</a>
            </div>`
    : ''

  const html = `      <main id="main-content">
        <article class="doc doc-${page.kind}">
          <header class="doc-head">
            <div class="doc-container">
              <p class="doc-eyebrow">${isLegal ? t('tos.eyebrow') : t('footer.nav.label')}</p>
              <h1>${title}</h1>${updated}${meta}
            </div>
          </header>
          <div class="doc-container doc-layout${aside ? ' has-aside' : ''}">
${aside ? `            <aside class="doc-aside">\n${aside}\n            </aside>\n` : ''}            <div class="doc-content">
${mobileToc}              <div class="tos-markdown">
${renderBody(doc, '                ')}
              </div>${aboutNext}${related}
            </div>
          </div>
        </article>
      </main>`

  return { doc, html }
}

// --- the page shell ---------------------------------------------------------

const firstParagraph = (doc) => {
  const block = doc.blocks.find((b) => b.type === 'paragraph')
  if (!block) return ''
  const text = block.text.replace(/\s+/g, ' ')
  return text.length > 165 ? `${text.slice(0, 162).replace(/[\s,;:.]+\S*$/, '')}…` : text
}

const shell = ({ lng, page, p, title, description, body, bodyClass }) => {
  const canonical = absoluteUrl(lng, page.file)
  const alternates = SITE
    ? LANGS.map(
        (target) => `    <link rel="alternate" hreflang="${HTML_LANG[target]}" href="${absoluteUrl(target, page.file)}">`,
      )
        .concat([`    <link rel="alternate" hreflang="x-default" href="${absoluteUrl(DEFAULT_LANG, page.file)}">`])
        .join('\n')
    : ''

  const jsonLd =
    page.id === 'main' && SITE
      ? `    <script type="application/ld+json">
{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"EndDeal","alternateName":["Endeal","ენდეალი"],"url":"${SITE}/"},{"@type":"Organization","name":"EndDeal","legalName":"EndDeal LLC","url":"${SITE}/","logo":"${SITE}/assets/images/icon-512.png","email":"${CONTACT.email}","telephone":"${CONTACT.phoneHref.replace('tel:', '')}"}]}
    </script>
`
      : ''

  return `<!doctype html>
<html lang="${HTML_LANG[lng]}" data-theme="light">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#0e0e0e" media="(prefers-color-scheme: dark)">

    <title>${title}</title>
    <meta name="description" content="${description}">
${canonical ? `    <link rel="canonical" href="${canonical}">\n` : ''}${alternates ? `${alternates}\n` : ''}
    <link rel="icon" href="${p.asset}images/favicon.ico" sizes="48x48">
    <link rel="icon" type="image/svg+xml" href="${p.asset}images/favicon.svg">
    <link rel="icon" type="image/png" sizes="192x192" href="${p.asset}images/icon-192.png">
    <link rel="apple-touch-icon" href="${p.asset}images/apple-touch-icon.png">

    <meta property="og:type" content="website">
    <meta property="og:site_name" content="EndDeal">
    <meta property="og:locale" content="${OG_LOCALE[lng]}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
${canonical ? `    <meta property="og:url" content="${canonical}">\n` : ''}${
    SITE ? `    <meta property="og:image" content="${SITE}/assets/images/og-image.png">\n` : ''
  }    <meta name="twitter:card" content="summary_large_image">
${jsonLd}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Georgian:wght@400;500;600;700&display=swap">
    <link rel="stylesheet" href="${p.asset}css/site.css">
    <script>
      // Settle the theme before first paint, so the page never flashes.
      try {
        var saved = localStorage.getItem('endeal-theme')
        var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
      } catch (e) {}
    </script>
  </head>
  <body id="top">
    <div id="root" class="${bodyClass}">
${body}
    </div>
    <script src="${p.asset}js/site.js" defer></script>
  </body>
</html>
`
}

// --- build ------------------------------------------------------------------

const written = []

for (const lng of LANGS) {
  const t = makeT(lng)
  const p = paths(lng)

  for (const page of PAGES) {
    let body
    let title
    let description
    let bodyClass

    if (page.id === 'main') {
      bodyClass = 'main-page'
      body = [renderNav(lng, t, p, page), renderMain(lng, t, p), renderFooter(lng, t, p), renderPremiumModal(t)].join(
        '\n\n',
      )
      title = `${t('home.meta.title')} · EndDeal`
      description = t('home.hero.lead')
    } else {
      bodyClass = 'doc-page'
      const rendered = renderDoc(lng, t, p, page)
      body = [renderNav(lng, t, p, page), rendered.html, renderFooter(lng, t, p)].join('\n\n')
      title = `${t(page.titleKey)} · EndDeal`
      description = escapeHtml(firstParagraph(rendered.doc))
    }

    const html = shell({ lng, page, p, title, description, body, bodyClass })
    const dir = lng === DEFAULT_LANG ? root : path.join(root, lng)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, page.file), html)
    written.push(path.relative(root, path.join(dir, page.file)).replace(/\\/g, '/'))
  }
}

// 404: one page, all three languages on it.
const notFound = `<!doctype html>
<html lang="${HTML_LANG[DEFAULT_LANG]}" data-theme="light">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 · EndDeal</title>
    <meta name="robots" content="noindex">
    <link rel="icon" type="image/svg+xml" href="assets/images/favicon.svg">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Georgian:wght@400;500;600;700&display=swap">
    <link rel="stylesheet" href="assets/css/site.css">
  </head>
  <body id="top">
    <main id="main-content" class="doc doc-legal">
      <div class="doc-container doc-layout">
        <div class="doc-content">
          <div class="tos-markdown">
            <h1>404</h1>
            <p lang="ka">გვერდი ვერ მოიძებნა. <a href="index.html">მთავარი გვერდი</a></p>
            <p lang="en">This page does not exist. <a href="en/index.html">Go to the main page</a></p>
            <p lang="ru">Страница не найдена. <a href="ru/index.html">На главную</a></p>
          </div>
        </div>
      </div>
    </main>
  </body>
</html>
`
fs.writeFileSync(path.join(root, '404.html'), notFound)
written.push('404.html')

if (SITE) {
  const urls = []
  for (const lng of LANGS) for (const page of PAGES) urls.push(absoluteUrl(lng, page.file))
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap)
  fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
  written.push('sitemap.xml', 'robots.txt')
} else {
  fs.writeFileSync(path.join(root, 'robots.txt'), 'User-agent: *\nAllow: /\n')
  written.push('robots.txt')
  console.log('note: siteUrl is empty in tools/site.config.json, so no canonical, hreflang or sitemap was written')
}

fs.writeFileSync(path.join(root, '.nojekyll'), '')

console.log(`${written.length} files written:\n  ${written.join('\n  ')}`)
