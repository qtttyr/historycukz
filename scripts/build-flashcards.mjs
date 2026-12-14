// Builds src/content/flashcards.json from the question sections of the reading digests.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const readingsDir = path.join(here, '..', 'src', 'content', 'readings')
const outFile = path.join(here, '..', 'src', 'content', 'flashcards.json')

const SECTION_RE = /exam|practice questions|model answers|seminar questions|questions with model answers/i
const ITEM_RE = /^\s*(\d+)[.)]\s+/
const TYPE_LABEL = String.raw`\*\*(?:MCQ|True\/False|Matching|Fill in the blanks|Odd one out|Short answer)\s*[:.]?\*\*`

function prettySource(file) {
  const rest = file.replace(/^T\d+_/, '').replace(/\.md$/, '').replace(/_/g, ' ')
  return rest.charAt(0).toUpperCase() + rest.slice(1)
}

function cardsFromChunk(chunk) {
  let t = chunk.trim()
  t = t.replace(new RegExp('^' + TYPE_LABEL + '\\s*', 'i'), '')
  if (!t) return []

  // "Q? → **A**" pairs
  const pairs = [...t.matchAll(/([^→\n]*?\?)\s*→\s*\*\*(.+?)\*\*/g)]
  if (pairs.length) return pairs.map(m => ({ q: m[1].trim(), a: m[2].trim() }))

  // explicit "**Answer: X**"
  let m = t.match(/^(.*?)\s*\*\*Answer:\s*(.+?)\*\*\s*$/is)
  if (m) return [{ q: m[1].trim(), a: m[2].trim() }]

  // "question **A:** answer"
  m = t.match(/^([\s\S]*?)\*\*A:\*\*\s*([\s\S]+)$/)
  if (m && m[1].trim().length > 10) return [{ q: m[1].trim(), a: m[2].trim() }]

  // trailing bold answer
  m = t.match(/^(.*?)\s*\*\*(.+?)\*\*\s*$/s)
  if (m && m[1].trim().length > 15) return [{ q: m[1].trim(), a: m[2].trim() }]

  // leading bold question
  m = t.match(/^\*\*(.+?)\*\*\s*([\s\S]+)$/)
  if (m) return [{ q: m[1].trim(), a: m[2].trim() }]

  // "statement → **verdict**" pairs without a question mark
  const arrows = [...t.matchAll(/([^→]+?)\s*→\s*\*\*(.+?)\*\*/g)]
  if (arrows.length) {
    return arrows.map(m2 => ({ q: m2[1].trim().replace(/^[;,\s]+/, ''), a: m2[2].trim() }))
  }

  // first question mark
  const qm = t.indexOf('?')
  if (qm > 12 && qm < t.length - 2) return [{ q: t.slice(0, qm + 1), a: t.slice(qm + 1).trim() }]

  // last resort: a single bolded answer embedded in the item
  const bolds = [...t.matchAll(/\*\*(.+?)\*\*/g)].map(m2 => m2[1])
  if (bolds.length === 1 && bolds[0].length < 200) {
    return [{ q: t.replace(/\*\*/g, ''), a: bolds[0] }]
  }

  return []
}

function cardsFromSection(body) {
  const text = body.join('\n')
  const out = []
  if (/^\s*\d+[.)]\s+/m.test(text)) {
    let cur = null
    for (const line of text.split('\n')) {
      if (ITEM_RE.test(line)) {
        if (cur) out.push(cur)
        cur = line.replace(ITEM_RE, '')
      } else if (cur !== null) cur += '\n' + line
    }
    if (cur) out.push(cur)
  } else {
    out.push(...text.split(/\n\s*\n/))
  }
  return out.flatMap(item =>
    item.split(new RegExp('(?=' + TYPE_LABEL + ')', 'i')).flatMap(cardsFromChunk),
  )
}

const cards = []
const report = []
for (const file of fs.readdirSync(readingsDir).filter(f => f.endsWith('.md')).sort()) {
  const topic = (file.match(/^(T\d+)_/) || [, 'GEN'])[1]
  const lines = fs.readFileSync(path.join(readingsDir, file), 'utf8').split('\n')
  const seen = new Set()
  let n = 0
  let i = 0
  while (i < lines.length) {
    if (/^##\s/.test(lines[i]) && SECTION_RE.test(lines[i])) {
      let j = i + 1
      while (j < lines.length && !/^##\s/.test(lines[j])) j++
      for (const c of cardsFromSection(lines.slice(i + 1, j))) {
        const q = c.q.replace(/\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim()
        const a = c.a.replace(/\s+/g, ' ').trim()
        if (q.length < 10 || !a || seen.has(q)) continue
        seen.add(q)
        n++
        cards.push({ id: `${topic}_${file.replace(/\.md$/, '')}_${n}`, topic, q, a, source: prettySource(file) })
      }
      i = j
    } else i++
  }
  report.push(`${file}: ${n}`)
}

// Seminar Q&A from the topic study sheets, as extra cards.
const topicsDir = path.join(here, '..', 'src', 'content', 'topics')
const seenAll = new Set(cards.map(c => c.q))
for (const file of fs.readdirSync(topicsDir).filter(f => f.endsWith('.json')).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(topicsDir, file), 'utf8'))
  ;(d.seminarQA || []).forEach((qa, i) => {
    const q = String(qa.q || '').replace(/\*/g, '').trim()
    const a = String(qa.a || '').trim()
    if (q.length < 10 || !a || seenAll.has(q)) return
    seenAll.add(q)
    cards.push({ id: `${d.id}_seminar_${i}`, topic: d.id, q, a, source: 'Seminar Q&A' })
  })
}

fs.writeFileSync(outFile, JSON.stringify(cards, null, 1))
console.log(report.join('\n'))
console.log(`total: ${cards.length} cards -> ${path.relative(process.cwd(), outFile)}`)
