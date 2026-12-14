// Merges the extra practice variants (C-F) into src/content/quiz.json.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const base = path.join(here, '..', 'src', 'content', 'quiz.json')
const extraDir = path.join(here, '..', '..', '_notes', 'studybase', 'quiz_extra')

const quiz = JSON.parse(fs.readFileSync(base, 'utf8'))
const existing = new Set(quiz.variants.map(v => v.id))

if (fs.existsSync(extraDir)) {
  for (const file of fs.readdirSync(extraDir).filter(f => f.endsWith('.json')).sort()) {
    const v = JSON.parse(fs.readFileSync(path.join(extraDir, file), 'utf8'))
    if (existing.has(v.id)) continue
    quiz.variants.push(v)
    existing.add(v.id)
    console.log(`merged variant ${v.id}: ${v.questions.length} questions`)
  }
}

fs.writeFileSync(base, JSON.stringify(quiz, null, 1))
console.log(`quiz now has ${quiz.variants.length} variants, ${quiz.variants.reduce((n, v) => n + v.questions.length, 0)} questions`)
