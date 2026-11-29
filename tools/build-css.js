// Assembles assets/css/site.css out of the redesign stylesheet
// (tools/_redesign.css, as published in the Endeal Pages Redesign review) by
// taking only the parts the public pages need, then appending
// src/css/additions.css.
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')
const source = fs.readFileSync(path.join(__dirname, '_redesign.css'), 'utf8')

// [section to keep, the section that follows it in the source]
const SECTIONS = [
  ['src/theme.css', 'src/index.css'],
  ['src/index.css', 'src/components/BorderedContainer.css'],
  ['src/components/Dropdown.css', 'src/components/ErrorBox.css'],
  ['src/components/Footer.css', 'src/components/Nav.css'],
  ['src/components/Nav.css', 'src/components/Login/LoginModal.css'],
  ['src/pages/MainPage.css', 'src/components/TosDocument.css'],
  ['src/components/TosDocument.css', 'src/pages/AboutUs.css'],
  ['src/pages/AboutUs.css', 'src/pages/Register/RegisterIndex.css'],
  ['src/components/landing/ContactSection.css', 'src/components/landing/landing.css'],
  ['src/components/landing/landing.css', 'src/pages/Register/RegisterLayout.css'],
]

const marker = (name) => `/* ${name} */`

const slice = (name, next) => {
  const start = source.indexOf(marker(name))
  if (start < 0) throw new Error(`missing section: ${name}`)
  const end = source.indexOf(marker(next), start + 1)
  if (end < 0) throw new Error(`missing end marker: ${next}`)
  return source.slice(start, end).trimEnd()
}

const parts = SECTIONS.map(([name, next]) => slice(name, next))
const additions = fs.readFileSync(path.join(root, 'src', 'css', 'additions.css'), 'utf8').trimEnd()

const css = `/* Endeal public pages - static build.
   Everything above the "Static site additions" section is the redesigned
   stylesheet from the Endeal Pages Redesign (round 7), copied verbatim:
   theme tokens, base elements, dropdown, footer, nav, main page, legal
   documents, about us and the landing bits. Rebuild with: npm run build */

${parts.join('\n\n')}

${additions}
`

const out = path.join(root, 'assets', 'css', 'site.css')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, css)
console.log(`site.css: ${css.split('\n').length} lines, ${(css.length / 1024).toFixed(1)} kB`)
