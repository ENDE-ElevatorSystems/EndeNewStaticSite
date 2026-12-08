// Assembles assets/css/site.css out of the redesign stylesheet
// (tools/_redesign.css, as published in the Endeal Pages Redesign review) by
// taking only the parts the public pages need, then appending
// src/css/additions.css.
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')
const source = fs.readFileSync(path.join(__dirname, '_redesign.css'), 'utf8')

// The source files to keep, in the order they appear in the source. Each runs
// to the next "/* <file>.css */" header.
const SECTIONS = [
  'src/theme.css',
  'src/index.css',
  'src/components/CloseButton.css',
  'src/components/Dropdown.css',
  'src/components/ErrorBox.css',
  'src/components/Input/Input.css',
  'src/components/Input/InputSelect.css',
  'src/components/Modal/Modal.css',
  'src/components/Modal/ModalHeader.css',
  'src/components/Modal/ModalFooter.css',
  'src/components/Modal/ModalScrollableBody.css',
  'src/components/Footer.css',
  'src/components/Nav.css',
  'src/pages/MainPage.css',
  'src/components/TosDocument.css',
  'src/pages/AboutUs.css',
  'src/components/landing/AppShowcase.css',
  'src/components/landing/BuildingRequestForm.css',
  'src/components/landing/ContactSection.css',
  'src/components/landing/HowItWorks.css',
  'src/components/landing/PackagesTeaser.css',
  'src/components/landing/PremiumModal.css',
  'src/components/landing/ServiceList.css',
  'src/components/landing/StoreButtons.css',
  'src/components/landing/landing.css',
]

const marker = (name) => `/* ${name} */`
const HEADER = /^\/\* [^\s*]+\.css \*\/$/gm

const slice = (name) => {
  const start = source.indexOf(marker(name))
  if (start < 0) throw new Error(`missing section: ${name}`)
  HEADER.lastIndex = start + 1
  const next = HEADER.exec(source)
  return source.slice(start, next ? next.index : source.length).trimEnd()
}

const parts = SECTIONS.map(slice)
const additions = fs.readFileSync(path.join(root, 'src', 'css', 'additions.css'), 'utf8').trimEnd()

const css = `/* Endeal public pages - static build.
   Everything above the "Static site additions" section is the redesigned
   stylesheet from the Endeal Pages Redesign (round 10), copied verbatim:
   theme tokens, base elements, dropdown, inputs, modal, footer, nav, main
   page, legal documents, about us and the landing components. Rebuild with: npm run build */

${parts.join('\n\n')}

${additions}
`

const out = path.join(root, 'assets', 'css', 'site.css')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, css)
console.log(`site.css: ${css.split('\n').length} lines, ${(css.length / 1024).toFixed(1)} kB`)
