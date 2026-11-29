// Rebuilds src/partials/skyline.svg from the HeroSkyline component in the
// extracted redesign bundle (tools/_patch.js.txt).
//
// The component is compiled JSX - one jsx("tag", { ...props }) call per line -
// so we read the calls as data and write the equivalent SVG markup. Nothing
// from the bundle is executed.
const fs = require('fs')
const path = require('path')

const src = fs.readFileSync(path.join(__dirname, '_patch.js.txt'), 'utf8')

const START = '// repo/src/components/landing/HeroSkyline.tsx'
const END = 'var HeroSkyline_default'
const from = src.indexOf(START)
const to = src.indexOf(END, from)
if (from < 0 || to < 0) throw new Error('HeroSkyline not found in the bundle')
const body = src.slice(from, to)

const ATTR = {
  fillRule: 'fill-rule',
  stopColor: 'stop-color',
  stopOpacity: 'stop-opacity',
  gradientUnits: 'gradientUnits',
  gradientTransform: 'gradientTransform',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
}

const escapeAttr = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Read `key: value` pairs out of one jsx() props object. */
const readProps = (text) => {
  const props = []
  const re = /([A-Za-z-]+|"[^"]+"):\s*(`[^`]*`|"(?:[^"\\]|\\.)*"|\d+(?:\.\d+)?)/g
  let m
  while ((m = re.exec(text))) {
    const name = m[1].replace(/"/g, '')
    if (name === 'children') continue
    let raw = m[2]
    let value
    if (raw.startsWith('`')) {
      // `url(#${uid}_Radial1)` / `${uid}_Radial1`
      value = raw.slice(1, -1).replace(/\$\{uid\}_Radial(\d)/g, (_, n) => `sk-radial${n}`)
    } else if (raw.startsWith('"')) {
      value = JSON.parse(raw)
    } else {
      value = raw
    }
    props.push([ATTR[name] || name, value])
  }
  return props
}

const attrsOf = (text) =>
  readProps(text)
    .map(([k, v]) => ` ${k}="${escapeAttr(String(v))}"`)
    .join('')

const lines = body.split('\n')
const shapes = []
const defs = []
let gradient = null

for (const line of lines) {
  const call = line.match(/jsxs?\(\s*"([a-zA-Z]+)",\s*\{(.*)$/)
  if (!call) {
    if (gradient && /^\s*\]\s*\}\)/.test(line)) {
      defs.push(`    <radialGradient${gradient.attrs}>\n${gradient.stops.map((s) => `      ${s}`).join('\n')}\n    </radialGradient>`)
      gradient = null
    }
    continue
  }
  const [, tag, rest] = call
  if (tag === 'radialGradient') {
    gradient = { attrs: attrsOf(rest), stops: [] }
    continue
  }
  const markup = `<${tag}${attrsOf(rest)} />`
  if (tag === 'stop' && gradient) gradient.stops.push(markup)
  else if (tag === 'svg' || tag === 'defs') continue
  else shapes.push(`  ${markup}`)
}

if (!shapes.length || !defs.length) throw new Error('nothing extracted')

const svg = `<svg class="__CLASS__" viewBox="0 0 4167 2084" xmlns="http://www.w3.org/2000/svg" focusable="false"__A11Y__>
${shapes.join('\n')}
  <defs>
${defs.join('\n')}
  </defs>
</svg>
`

const outDir = path.join(__dirname, '..', 'src', 'partials')
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'skyline.svg'), svg)
console.log(`skyline.svg: ${shapes.length} shapes, ${defs.length} gradients, ${svg.length} bytes`)
