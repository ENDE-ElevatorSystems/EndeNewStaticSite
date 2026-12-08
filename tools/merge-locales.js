// Merges the EndeSite repo locales with the redesign's translation.additions
// and writes the keys this static site uses into src/data/strings-<lng>.json.
const fs = require('fs')
const path = require('path')

const REPO = process.env.ENDESITE_REPO || 'D:/Dev/Projects/JS/EndeSite'
const tools = __dirname
const outDir = path.join(tools, '..', 'src', 'data')

const LANGS = ['ka', 'en', 'ru']

// Keys the static pages render. Dotted paths, as i18next sees them.
const KEYS = [
  'address',
  'logout',
  'login.label',
  'register.label',
  'register.goToCabinet',
  'nav.label',
  'nav.skip',
  'nav.logo',
  'nav.home',
  'nav.services',
  'nav.about.us',
  'nav.contact',
  'nav.cabinet',
  'nav.language',
  'nav.menu',
  'nav.theme.light',
  'nav.theme.dark',
  'footer.tagline',
  'footer.nav.label',
  'footer.account.label',
  'footer.legal.label',
  'footer.contact.label',
  'footer.copyright',
  'home.meta.title',
  'home.hero.eyebrow',
  'home.hero.title',
  'home.hero.lead',
  'home.hero.register',
  'home.hero.how',
  'home.hero.registered',
  'home.hero.login',
  'home.hero.points.maintenance',
  'home.hero.points.payments',
  'home.hero.points.community',
  'home.services.eyebrow',
  'home.services.title',
  'home.services.lead',
  'home.cabinet.mock.budget',
  'home.cabinet.mock.payments',
  'home.cabinet.mock.polls',
  'home.cabinet.mock.chat',
  'home.cabinet.mock.neighbours',
  'home.cabinet.mock.budgetTitle',
  'home.cabinet.mock.pollTag',
  'home.cabinet.mock.pollTitle',
  'home.cabinet.mock.pollProgress',
  'home.cabinet.mock.paid',
  'home.cabinet.mock.paymentTitle',
  'home.how.eyebrow',
  'home.how.title',
  'home.how.lead',
  'home.how.start',
  'home.why.eyebrow',
  'home.why.title',
  'home.why.lead',
  'home.contact.title',
  'home.contact.lead',
  'home.contact.email',
  'home.contact.phone',
  'home.contact.office',
  'home.contact.map',
  'home.contact.newTab',
  'about-us-title',
  'about.services',
  'about.next.title',
  'about.next.text',
  'tos.eyebrow',
  'tos.contents',
  'tos.sections_one',
  'tos.sections_few',
  'tos.sections_many',
  'tos.sections_other',
  'tos.readingTime',
  'tos.related',
  'tos.backToTop',
  'tos.site.usage.label',
  'tos.privacy.policy.label',
  'tos.data.protection.label',
]

// Grouped keys, expanded below: prefix -> [ids] x [leaf...]
const GROUPS = [
  ['home.why.items', ['decisions', 'expenses', 'chairpersons', 'signatures', 'communication', 'maintenance'], ['problem', 'solution']],
]
for (const [prefix, ids, leaves] of GROUPS) {
  for (const id of ids) for (const leaf of leaves) KEYS.push(`${prefix}.${id}.${leaf}`)
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// Every main-page, nav and footer string the redesign adds (round 8 onwards:
// app showcase, how it works, services, packages, request form, premium sheet).
const flatKeys = (tree, prefix = '') =>
  Object.entries(tree).flatMap(([k, v]) => (isPlainObject(v) ? flatKeys(v, `${prefix}${k}.`) : [`${prefix}${k}`]))
const ADDED = flatKeys(JSON.parse(fs.readFileSync(path.join(tools, '_additions-en.json'), 'utf8'))).filter((k) =>
  /^(home|nav|footer)\./.test(k),
)
for (const key of ADDED) if (!KEYS.includes(key)) KEYS.push(key)

const deepMerge = (base, extra) => {
  const out = { ...base }
  for (const [k, v] of Object.entries(extra)) {
    out[k] = isPlainObject(v) && isPlainObject(out[k]) ? deepMerge(out[k], v) : v
  }
  return out
}

/**
 * i18next resolves a dotted key by walking the tree, but these files also hold
 * flat keys with dots in them ("nav.about.us"). Try both.
 */
const lookup = (tree, key) => {
  if (Object.prototype.hasOwnProperty.call(tree, key) && typeof tree[key] === 'string') return tree[key]
  const parts = key.split('.')
  for (let cut = parts.length - 1; cut >= 1; cut--) {
    const head = parts.slice(0, cut).join('.')
    const node = tree[head]
    if (isPlainObject(node)) {
      const rest = parts.slice(cut).join('.')
      const found = lookup(node, rest)
      if (found !== undefined) return found
    }
  }
  let node = tree
  for (const part of parts) {
    if (!isPlainObject(node)) return undefined
    node = node[part]
  }
  return typeof node === 'string' ? node : undefined
}

fs.mkdirSync(outDir, { recursive: true })

const extra = JSON.parse(fs.readFileSync(path.join(outDir, 'extra.json'), 'utf8'))

const report = {}
for (const lng of LANGS) {
  const repo = JSON.parse(fs.readFileSync(path.join(REPO, 'public/locales', lng, 'translation.json'), 'utf8'))
  const additions = JSON.parse(fs.readFileSync(path.join(tools, `_additions-${lng}.json`), 'utf8'))
  const merged = deepMerge(deepMerge(repo, additions), extra[lng] || {})

  const strings = {}
  const missing = []
  for (const key of KEYS) {
    const value = lookup(merged, key)
    if (value === undefined) missing.push(key)
    else strings[key] = value
  }
  fs.writeFileSync(path.join(outDir, `strings-${lng}.json`), JSON.stringify(strings, null, 2) + '\n')
  report[lng] = { have: Object.keys(strings).length, missing }
}

console.log(JSON.stringify(report, null, 2))
