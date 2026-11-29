// Pulls the three translation.additions objects out of the extracted redesign
// bundle (tools/_patch.js.txt) and writes them as JSON into tools/.
//
// The bundle stores them as plain JS object literals (bare keys, double-quoted
// string values). We walk the characters and quote the bare keys, so the result
// is JSON we can parse - no code from the bundle is ever executed.
const fs = require('fs')
const path = require('path')

const dir = __dirname
const src = fs.readFileSync(path.join(dir, '_patch.js.txt'), 'utf8')

const langs = {
  translation_additions_default: 'en',
  translation_additions_default2: 'ka',
  translation_additions_default3: 'ru',
}

/** Slice the balanced `{ ... }` literal that starts at `start`. */
const sliceObject = (text, start) => {
  let depth = 0
  let inString = false
  for (let i = start; i < text.length; i++) {
    const c = text[i]
    if (inString) {
      if (c === '\\') i++
      else if (c === '"') inString = false
      continue
    }
    if (c === '"') inString = true
    else if (c === '{') depth++
    else if (c === '}') {
      depth--
      if (depth === 0) return text.slice(start, i + 1)
    }
  }
  throw new Error('unbalanced object literal')
}

/** Turn a JS object literal with bare keys into JSON text. */
const toJson = (literal) => {
  let out = ''
  let inString = false
  for (let i = 0; i < literal.length; i++) {
    const c = literal[i]
    if (inString) {
      if (c === '\\' && literal[i + 1] === 'x') {
        // \xA9 -> ©, so JSON.parse accepts it
        out += '\\u00' + literal.slice(i + 2, i + 4)
        i += 3
        continue
      }
      out += c
      if (c === '\\') {
        out += literal[++i]
      } else if (c === '"') {
        inString = false
      }
      continue
    }
    if (c === '"') {
      inString = true
      out += c
      continue
    }
    if (/[A-Za-z_$]/.test(c)) {
      // a bare identifier: only ever a key in these files
      let word = ''
      while (i < literal.length && /[\w$]/.test(literal[i])) word += literal[i++]
      i--
      out += JSON.stringify(word)
      continue
    }
    out += c
  }
  return out
}

for (const [name, lng] of Object.entries(langs)) {
  const marker = `var ${name} = `
  const i = src.indexOf(marker)
  if (i < 0) {
    console.error('missing', name)
    continue
  }
  const literal = sliceObject(src, i + marker.length)
  const obj = JSON.parse(toJson(literal))
  fs.writeFileSync(path.join(dir, `_additions-${lng}.json`), JSON.stringify(obj, null, 2))
  console.log(lng, Object.keys(obj).length, 'top-level keys')
}
