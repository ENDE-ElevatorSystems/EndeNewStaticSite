// Turns the legal/company texts in src/tos/<lng>/*.md into the markup the
// redesign renders.
//
// normalizeTos() is a port of repo/src/components/tosMarkdown.ts: it finds the
// title, the "last updated" line and the headings, and promotes bare lines that
// read like headings. render() then writes the HTML react-markdown produced,
// including the clause paragraphs ("4.2. ..." with the number in its own
// column) and GFM's automatic links.

const HEADING = /^(#{1,6})\s+(.*)$/
const LIST_ITEM = /^([-*+]|\d+[.)])\s+/
const CLAUSE = /^(\d+(?:\.\d+)+)\.?\s+/

const headingId = (index) => `tos-section-${index + 1}`

const looksLikeHeading = (line, next) =>
  line.length <= 120 && !/[.;:,]$/.test(line) && !CLAUSE.test(line) && !LIST_ITEM.test(line) && next !== ''

const normalizeTos = (source) => {
  const lines = source
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trim())
  let i = 0
  while (i < lines.length && lines[i] === '') i += 1

  let title
  const first = lines[i]
  if (first && !HEADING.test(first) && !LIST_ITEM.test(first) && first.length < 100 && (lines[i + 1] ?? '') === '') {
    title = first
    i += 1
  }

  let end = lines.length
  while (end > i && lines[end - 1] === '') end -= 1

  let updated
  const last = lines[end - 1]
  if (last && last.length < 90 && /\b(19|20)\d{2}\b/.test(last) && !CLAUSE.test(last) && !LIST_ITEM.test(last)) {
    updated = last.replace(/\.$/, '')
    end -= 1
  }

  const headings = []
  const blocks = []
  let previousBlank = true
  let previousList = false

  for (; i < end; i += 1) {
    const line = lines[i]
    if (line === '') {
      previousBlank = true
      previousList = false
      continue
    }
    const next = i + 1 < end ? lines[i + 1] : ''
    const isList = LIST_ITEM.test(line) && !CLAUSE.test(line)

    const heading = line.match(HEADING)
    if (heading) {
      const level = Math.max(2, heading[1].length)
      const text = heading[2]
      const id = level <= 2 ? headingId(headings.length) : undefined
      if (level <= 2) headings.push({ id, text })
      blocks.push({ type: 'heading', level, text, id })
    } else if (previousBlank && !isList && looksLikeHeading(line, next)) {
      const id = headingId(headings.length)
      headings.push({ id, text: line })
      blocks.push({ type: 'heading', level: 2, text: line, id })
    } else if (isList) {
      const item = line.replace(LIST_ITEM, '')
      const ordered = /^\d/.test(line)
      const previous = blocks[blocks.length - 1]
      if (previousList && previous && previous.type === 'list' && previous.ordered === ordered) previous.items.push(item)
      else blocks.push({ type: 'list', ordered, items: [item] })
    } else {
      blocks.push({ type: 'paragraph', text: line })
    }

    previousBlank = false
    previousList = isList
  }

  const words = blocks
    .map((b) => (b.type === 'list' ? b.items.join(' ') : b.text))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length

  return { blocks, headings, title, updated, minutes: Math.max(1, Math.round(words / 200)) }
}

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** GFM turns bare addresses and links into real ones; these texts use both. */
const autolink = (text) => {
  let out = text.replace(/\bhttps?:\/\/[^\s<>()]+[^\s<>().,;:]/g, (url) => `<a href="${url}">${url}</a>`)
  out = out.replace(
    /(^|[\s(])([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,
    (_, lead, address) => `${lead}<a href="mailto:${address}">${address}</a>`,
  )
  return out
}

const inline = (text) => autolink(escapeHtml(text))

const renderBlock = (block) => {
  if (block.type === 'heading') {
    const id = block.id ? ` id="${block.id}"` : ''
    const tag = `h${Math.min(block.level, 6)}`
    return `<${tag}${id}>${inline(block.text)}</${tag}>`
  }
  if (block.type === 'list') {
    const tag = block.ordered ? 'ol' : 'ul'
    const items = block.items.map((item) => `<li>${inline(item)}</li>`).join('\n')
    return `<${tag}>\n${items}\n</${tag}>`
  }
  const clause = block.text.match(CLAUSE)
  if (clause) {
    const depth = clause[1].split('.').length
    const rest = block.text.slice(clause[0].length)
    return (
      `<p class="tos-clause" data-depth="${depth}">` +
      `<span class="tos-clause-no">${inline(clause[1])}</span>` +
      `<span>${inline(rest)}</span></p>`
    )
  }
  return `<p>${inline(block.text)}</p>`
}

const renderBody = (doc, indent = '        ') =>
  doc.blocks
    .map(renderBlock)
    .join('\n')
    .split('\n')
    .map((line) => indent + line)
    .join('\n')

module.exports = { normalizeTos, renderBody, escapeHtml }
