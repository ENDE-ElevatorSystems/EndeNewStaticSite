// Writes the static Endeal public pages: the main page, About us and the three
// legal documents, each in Georgian, English and Russian.
//
// The markup follows the redesigned components (Nav, Footer, MainPage,
// ContactSection, TosDocument, AboutUs) from the Endeal Pages Redesign, with
// one difference: this site has no running app, so every action that used to
// call a route is a link to the app instead.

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

// --- content tables, as in repo/src/pages/MainPage.tsx -----------------------

const HERO_POINTS = ['maintenance', 'payments', 'community']

const SERVICES = [
  { key: 'maintenance', icon: 'wrench' },
  { key: 'security', icon: 'shield' },
  { key: 'digital', icon: 'dashboard' },
  { key: 'communication', icon: 'chat' },
  { key: 'transparency', icon: 'receipt' },
  { key: 'decisions', icon: 'ballot' },
]

const CABINET_FEATURES = [
  { key: 'payments', icon: 'chart' },
  { key: 'polls', icon: 'ballot' },
  { key: 'chat', icon: 'chat' },
  { key: 'cards', icon: 'card' },
]

const STEPS = [
  { key: 'building', icon: 'building' },
  { key: 'account', icon: 'user' },
  { key: 'apartments', icon: 'home' },
  { key: 'confirm', icon: 'phone' },
]

const SOLUTIONS = ['decisions', 'expenses', 'chairpersons', 'signatures', 'communication', 'maintenance']

const BUDGET_BARS = [46, 62, 38, 70, 54, 82, 66, 58, 74, 50, 88, 64]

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
  { key: 'products', href: `${p.page('index.html')}#cabinet`, label: t('nav.products') },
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
    `<a href="${p.page('index.html')}#cabinet">${t('nav.products')}</a>`,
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

// --- the contact section (its own component in the redesign) ----------------

const renderContactSection = (t) => `        <section id="contact" class="home-section home-contact" aria-labelledby="contact-title">
          <div class="home-container">
            <header class="home-section-head">
              <p class="home-eyebrow">${t('nav.contact')}</p>
              <h2 id="contact-title">${t('home.contact.title')}</h2>
              <p class="home-section-lead">${t('home.contact.lead')}</p>
            </header>
            <ul class="home-contact-grid">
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
            <div class="home-final-cta">
              <div>
                <h2>${t('home.final.title')}</h2>
                <p>${t('home.final.lead')}</p>
              </div>
              <a class="as-button home-cta-primary" href="${APP}/register">${t('home.hero.register')}${icon('arrow-right', 18)}</a>
            </div>
          </div>
        </section>`

// --- the main page ----------------------------------------------------------

const renderMain = (t) => {
  const points = HERO_POINTS.map(
    (key) => `              <li><span class="home-check">${icon('check', 14)}</span>${t(`home.hero.points.${key}`)}</li>`,
  ).join('\n')

  const services = SERVICES.map(
    (service) => `              <li class="home-service-card">
                <span class="home-icon">${icon(service.icon)}</span>
                <h3>${t(`home.services.items.${service.key}.title`)}</h3>
                <p>${t(`home.services.items.${service.key}.text`)}</p>
              </li>`,
  ).join('\n')

  const features = CABINET_FEATURES.map(
    (feature) => `                <li>
                  <span class="home-icon home-icon-sm">${icon(feature.icon, 20)}</span>
                  <div>
                    <h3>${t(`home.cabinet.features.${feature.key}.title`)}</h3>
                    <p>${t(`home.cabinet.features.${feature.key}.text`)}</p>
                  </div>
                </li>`,
  ).join('\n')

  const steps = STEPS.map(
    (step, index) => `              <li class="home-step">
                <div class="home-step-top">
                  <span class="home-step-number">${index + 1}</span>
                  <span class="home-step-line" aria-hidden="true"></span>
                </div>
                <span class="home-icon home-icon-sm">${icon(step.icon, 20)}</span>
                <h3>${t(`home.how.steps.${step.key}.title`)}</h3>
                <p>${t(`home.how.steps.${step.key}.text`)}</p>
              </li>`,
  ).join('\n')

  const solutions = SOLUTIONS.map(
    (key) => `              <li>
                <span class="home-solution-problem">${t(`home.why.items.${key}.problem`)}</span>
                <span class="home-solution-arrow" aria-hidden="true">${icon('arrow-right', 16)}</span>
                <span class="home-solution-fix">${t(`home.why.items.${key}.solution`)}</span>
              </li>`,
  ).join('\n')

  const bars = BUDGET_BARS.map(
    (height, i) => `<span style="height: ${height}%"${i === 10 ? ' class="is-peak"' : ''}></span>`,
  ).join('')

  const mockSide = [
    ['chart', 'budget', true],
    ['receipt', 'payments', false],
    ['ballot', 'polls', false],
    ['chat', 'chat', false],
    ['users', 'neighbours', false],
  ]
    .map(
      ([iconName, key, active]) =>
        `                  <span${active ? ' class="is-active"' : ''}>${icon(iconName, 16)}${t(
          `home.cabinet.mock.${key}`,
        )}</span>`,
    )
    .join('\n')

  return `      <main id="main-content" class="home">
        <section class="home-hero" aria-labelledby="home-hero-title">
          <div class="home-container home-hero-grid">
            <div class="home-hero-copy">
              <p class="home-eyebrow">${t('home.hero.eyebrow')}</p>
              <h1 id="home-hero-title" class="home-hero-title">${t('home.hero.title')}</h1>
              <p class="home-hero-lead">${t('home.hero.lead')}</p>
              <div class="home-hero-actions">
                <a class="as-button home-cta-primary" href="${APP}/register">${t('home.hero.register')}${icon('arrow-right', 18)}</a>
                <a class="as-button button-white home-cta-secondary" href="#how-it-works">${t('home.hero.how')}</a>
              </div>
              <p class="home-hero-login">${t('home.hero.registered')} <a class="home-text-link" href="${APP}/">${t('home.hero.login')}</a></p>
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

        <section id="services" class="home-section" aria-labelledby="services-title">
          <div class="home-container">
            <header class="home-section-head">
              <p class="home-eyebrow">${t('home.services.eyebrow')}</p>
              <h2 id="services-title">${t('home.services.title')}</h2>
              <p class="home-section-lead">${t('home.services.lead')}</p>
            </header>
            <ul class="home-service-grid">
${services}
            </ul>
          </div>
        </section>

        <section id="cabinet" class="home-section home-section-muted" aria-labelledby="cabinet-title">
          <div class="home-container home-cabinet-grid">
            <div>
              <header class="home-section-head home-section-head-start">
                <p class="home-eyebrow">${t('home.cabinet.eyebrow')}</p>
                <h2 id="cabinet-title">${t('home.cabinet.title')}</h2>
                <p class="home-section-lead">${t('home.cabinet.lead')}</p>
              </header>
              <ul class="home-feature-list">
${features}
              </ul>
            </div>
            <div class="home-mock" aria-hidden="true">
              <div class="home-mock-bar"><span></span><span></span><span></span></div>
              <div class="home-mock-body">
                <div class="home-mock-side">
${mockSide}
                </div>
                <div class="home-mock-main">
                  <div class="home-mock-card">
                    <div class="home-mock-card-head">
                      <strong>${t('home.cabinet.mock.budgetTitle')}</strong>
                      <span>${YEAR}</span>
                    </div>
                    <div class="home-mock-bars">${bars}</div>
                  </div>
                  <div class="home-mock-row">
                    <div class="home-mock-card">
                      <span class="home-mock-tag">${t('home.cabinet.mock.pollTag')}</span>
                      <strong class="home-mock-title">${t('home.cabinet.mock.pollTitle')}</strong>
                      <div class="home-mock-progress"><span style="width: 66%"></span></div>
                      <small>${t('home.cabinet.mock.pollProgress')}</small>
                    </div>
                    <div class="home-mock-card">
                      <span class="home-mock-tag is-success">${t('home.cabinet.mock.paid')}</span>
                      <strong class="home-mock-title">${t('home.cabinet.mock.paymentTitle')}</strong>
                      <div class="home-mock-lines"><span></span><span></span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" class="home-section" aria-labelledby="how-title">
          <div class="home-container">
            <header class="home-section-head">
              <p class="home-eyebrow">${t('home.how.eyebrow')}</p>
              <h2 id="how-title">${t('home.how.title')}</h2>
              <p class="home-section-lead">${t('home.how.lead')}</p>
            </header>
            <ol class="home-steps">
${steps}
            </ol>
            <div class="home-steps-cta">
              <a class="as-button home-cta-primary" href="${APP}/register">${t('home.how.start')}${icon('arrow-right', 18)}</a>
            </div>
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

${renderContactSection(t)}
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
      body = [renderNav(lng, t, p, page), renderMain(t), renderFooter(lng, t, p)].join('\n\n')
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
