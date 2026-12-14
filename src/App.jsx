import React, { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { GRP_RULES, GRP_TOPICS } from './grp.js'
import { TopicFigure, TopicPhoto, CourseArc } from './figures.jsx'
import { TOPIC_PHOTOS } from './photos.js'

/* ------------------------------------------------------------------ */
/* content                                                             */
/* ------------------------------------------------------------------ */

const topicModules = import.meta.glob('./content/topics/*.json', { eager: true, import: 'default' })
const quizModules = import.meta.glob('./content/quiz.json', { eager: true, import: 'default' })
const cardModules = import.meta.glob('./content/flashcards.json', { eager: true, import: 'default' })
const readingModules = import.meta.glob('./content/readings/*.md', { query: '?raw', import: 'default', eager: true })

const TOPIC_META = [
  { id: 'T1', short: 'Introduction & Prehistory', title: 'Introduction to the Discipline, Prehistory and the Origins of Kazakh Statehood', theme: 'Anthropogenesis · nomadic civilisation · Central Asia as a region' },
  { id: 'T2', short: 'Turkic Civilisation', title: 'Turkic Civilisation and the Great Steppe', theme: 'Türk qaghanates · qut and Ötüken · Sogdian symbiosis' },
  { id: 'T3', short: 'Ulug Ulus & Kazakh Khanate', title: 'The Ulug Ulus Era and the Rise of the Kazakh Khanate', theme: 'Golden Horde · zhüzes · khanate formation · Russian advance' },
  { id: 'T4', short: 'Russian Colonisation', title: 'The Colonisation of Kazakhstan by the Russian Empire', theme: 'Poddanstvo · 1822 Regulation · land norms · resettlement' },
  { id: 'T5', short: 'Resistance & Alash', title: 'The Kazakh People’s Resistance to Colonial Domination', theme: 'Kenesary · 1916 revolt · Alash · Karkaraly petition' },
  { id: 'T6', short: 'National Liberation & Alash', title: 'The National Liberation Movement: The Alash Movement', theme: 'Karkaraly petition · Alash Orda · autonomy' },
  { id: 'T7', short: 'Soviet Modernisation', title: 'Political and Socio-Economic Modernisation under Soviet Rule', theme: 'NEP · Turksib · collectivisation · famine · repressions' },
  { id: 'T8', short: 'Late Soviet & Perestroika', title: 'Contradictions and Consequences of Late Soviet Reforms', theme: 'De-Stalinisation · Virgin Lands · Jeltoqsan · perestroika' },
  { id: 'T9', short: 'Independent Kazakhstan', title: 'The Revival of National Statehood and Independent Kazakhstan', theme: 'Independence · state programmes · mythologisation of history' },
  { id: 'T10', short: 'Foreign Policy', title: 'Foreign Policy and International Relations of Kazakhstan', theme: 'Multi-vector policy · organisations · integration' },
]

const EXTRA_READINGS = { T6: ['T5_uyama_1916_alash'] }

const quizData = Object.values(quizModules)[0] || { variants: [] }
const cards = Object.values(cardModules)[0] || []

function prettyReadingName(file) {
  const m = file.match(/^(T\d+)_(.*)$/)
  let rest = m ? m[2] : file
  rest = rest.replace(/_/g, ' ').replace(/&amp;/g, '&').trim()
  return rest.charAt(0).toUpperCase() + rest.slice(1)
}

const readings = Object.entries(readingModules)
  .map(([path, text]) => {
    const file = path.split('/').pop().replace(/\.md$/, '')
    const m = file.match(/^(T\d+)_(.*)$/)
    return {
      id: file,
      topicId: m ? m[1] : null,
      title: prettyReadingName(file),
      text,
    }
  })
  .sort((a, b) => (a.topicId || '').localeCompare(b.topicId || '') || a.title.localeCompare(b.title))

const topicData = id => topicModules[`./content/topics/${id}.json`] || null
const topics = TOPIC_META.map(m => ({ ...m, data: topicData(m.id) }))

const totalQuizQuestions = (quizData.variants || []).reduce((n, v) => n + (v.questions || []).length, 0)

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const cx = (...a) => a.filter(Boolean).join(' ')

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ }
  }, [key, value])
  return [value, setValue]
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const OPTION_KEYS = 'ABCDEF'
const normAnswer = a => (String(a || '').trim().toUpperCase().match(/[A-F]/) || [''])[0]
const cleanOption = o => String(o || '').replace(/^[A-F]\)\s*/, '')

function Md({ children }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children || ''}</ReactMarkdown>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* sidebar                                                             */
/* ------------------------------------------------------------------ */

function Sidebar({ route, onNav, onOpenTopic, onOpenReading, topics, readings, visited, theme, setTheme }) {
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const out = []
    for (const t of topics) {
      const hay = [t.short, t.title, ...(t.data?.mustKnow || []), ...(t.data?.terms || []).map(x => x.term)].join(' ').toLowerCase()
      if (hay.includes(q)) out.push({ kind: 'topic', id: t.id, label: t.short, sub: 'Topic ' + t.id.slice(1) })
    }
    for (const r of readings) {
      if ((r.title + ' ' + r.text).toLowerCase().includes(q)) {
        out.push({ kind: 'reading', id: r.id, label: r.title, sub: 'Reading · ' + (r.topicId || 'general') })
      }
    }
    return out.slice(0, 9)
  }, [query, topics, readings])

  const nav = [
    ['dashboard', 'Overview'],
    ['practice', 'Practice tests'],
    ['flashcards', 'Flashcards'],
    ['library', 'Reading library'],
    ['grp', 'Group Research Project'],
  ]

  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => onNav('dashboard')} style={{ cursor: 'pointer' }}>
        <h1>History of Kazakhstan</h1>
        <div className="sub">Study base · PX0006</div>
      </div>

      <div className="search">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search topics, terms, readings…"
          aria-label="Search"
        />
        {results.length > 0 && (
          <div className="search-results">
            {results.map(r => (
              <button
                key={r.kind + r.id}
                onClick={() => {
                  setQuery('')
                  r.kind === 'topic' ? onOpenTopic(r.id) : onOpenReading(r.id)
                }}
              >
                {r.label}
                <span className="small">{r.sub}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="nav">
        {nav.map(([view, label]) => (
          <button key={view} className={cx(route.view === view && 'active')} onClick={() => onNav(view)}>
            {label}
          </button>
        ))}
        <div className="nav-label">Topics</div>
        {topics.map(t => (
          <button
            key={t.id}
            className={cx(route.view === 'topic' && route.id === t.id && 'active')}
            onClick={() => onOpenTopic(t.id)}
          >
            <span className="num">{t.id}</span>
            <span>{t.short}</span>
            {visited.includes(t.id) && <span className="dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-foot">
        <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          <span>{theme === 'dark' ? 'Dark theme' : 'Light theme'}</span>
          <span>{theme === 'dark' ? '◐' : '◑'}</span>
        </button>
      </div>
    </aside>
  )
}

/* ------------------------------------------------------------------ */
/* dashboard                                                           */
/* ------------------------------------------------------------------ */

function Dashboard({ topics, readings, cards, totalQuizQuestions, progress, onOpenTopic, onNav }) {
  const visited = progress.visited || []
  const mastered = cards.filter(c => (progress.cards?.[c.id]?.good || 0) > 0).length
  const quizBest = Object.values(progress.quiz || {})
  const quizAvg = quizBest.length
    ? Math.round(quizBest.reduce((s, q) => s + (q.best / Math.max(1, q.total)) * 100, 0) / quizBest.length)
    : null

  return (
    <div>
      <div className="hero">
        <div className="kicker">Cardiff University Kazakhstan · PX0006</div>
        <h1 className="page-title">Everything you need, in one place.</h1>
        <p className="lede">
          All ten topics distilled: the arguments, the names, the dates, the terms, the seminar questions
          and the full reading digests. Then test yourself on the real mock exams until nothing is missing.
        </p>
      </div>

      <div className="stats">
        <div className="stat"><div className="n">{topics.length}</div><div className="l">Topics</div></div>
        <div className="stat"><div className="n">{readings.length}</div><div className="l">Reading digests</div></div>
        <div className="stat"><div className="n">{cards.length}</div><div className="l">Flashcards</div></div>
        <div className="stat"><div className="n">{totalQuizQuestions}</div><div className="l">Test questions</div></div>
      </div>

      <div className="section">
        <div className="section-head"><h2>The arc of the course</h2><span className="small muted">click an era to jump in</span></div>
        <div className="fig" style={{ paddingBottom: 4 }}>
          <CourseArc onOpenTopic={onOpenTopic} />
        </div>
      </div>

      <div className="section">
        <div className="section-head">
          <h2>Your progress</h2>
          <span className="small muted">{visited.length}/10 topics opened</span>
        </div>
        <div className="card">
          <div className="stack">
            <ProgressRow label="Topics studied" value={visited.length} total={10} />
            <ProgressRow label="Flashcards mastered" value={mastered} total={Math.max(1, cards.length)} />
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="small muted">Practice test average</span>
              <span className="mono small">{quizAvg == null ? 'no attempts yet' : quizAvg + '%'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-head">
          <h2>Topics</h2>
          <span className="small muted">T1 → T10</span>
        </div>
        <div className="topic-grid">
          {topics.map(t => (
            <button key={t.id} className="topic-card" onClick={() => onOpenTopic(t.id)}>
              <span className="tc-num">{t.id} {visited.includes(t.id) ? '· studied' : ''}</span>
              <span className="tc-title">{t.short}</span>
              <span className="tc-meta">{t.theme}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="section">
        <div className="section-head"><h2>How to use this base</h2></div>
        <div className="grid2">
          <div className="card">
            <h3>1 · Learn the essentials</h3>
            <p className="small muted" style={{ margin: 0 }}>
              Each topic opens with must-know facts, a timeline, people and terms, and the debates. Read that
              before touching the long readings.
            </p>
          </div>
          <div className="card">
            <h3>2 · Drill the cards</h3>
            <p className="small muted" style={{ margin: 0 }}>
              Flashcards are generated from the exam-style questions inside every reading digest. “Again”
              brings a card back until it sticks.
            </p>
          </div>
          <div className="card">
            <h3>3 · Sit the mock exams</h3>
            <p className="small muted" style={{ margin: 0 }}>
              Two 40-question variants with full explanations for every answer. Practice mode gives instant
              feedback; exam mode hides it until the end.
            </p>
          </div>
          <div className="card">
            <h3>4 · Go deeper only where needed</h3>
            <p className="small muted" style={{ margin: 0 }}>
              Every reading digest is in the library, searchable, with thesis, evidence and page references.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProgressRow({ label, value, total }) {
  const pct = Math.round((value / Math.max(1, total)) * 100)
  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 5 }}>
        <span className="small muted">{label}</span>
        <span className="mono small">{value}/{total}</span>
      </div>
      <div className="progress"><span style={{ width: pct + '%' }} /></div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* topic page                                                          */
/* ------------------------------------------------------------------ */

const TABS = ['Essentials', 'Timeline', 'People & terms', 'Debates', 'Seminar Q&A', 'Readings', 'Flashcards']

function TopicPage({ meta, readings, cards, onNav, onOpenReading }) {
  const [tab, setTab] = useState('Essentials')
  const [readingId, setReadingId] = useState(null)
  const data = meta.data
  const topicReadings = readings.filter(
    r => r.topicId === meta.id || (EXTRA_READINGS[meta.id] || []).includes(r.id),
  )
  const topicCards = cards.filter(c => c.topic === meta.id)
  const currentReading = topicReadings.find(r => r.id === readingId) || topicReadings[0]

  return (
    <div>
      <div className="topic-head">
        <div>
          <div className="kicker">{meta.id} · History of Kazakhstan</div>
          <h1 className="page-title">{data?.title || meta.title}</h1>
          <p className="lede">{data?.period ? `${data.period} · ` : ''}{meta.theme}</p>
        </div>
        <span className="pill accent">{meta.id}</span>
      </div>

      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={cx('tab', tab === t && 'active')} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <div className="tab-body">
        {!data && <div className="empty">This topic’s study sheet is still being generated. Readings and cards are available below.</div>}

        {tab === 'Essentials' && data && (
          <div>
            <div className="card" style={{ marginBottom: 18 }}>
              <h3>Overview</h3>
              <p style={{ margin: 0 }}>{data.overview}</p>
            </div>
            <TopicFigure topicId={meta.id} />
            <TopicPhoto topicId={meta.id} photo={TOPIC_PHOTOS[meta.id]} />
            <div className="section-head"><h2>Must know</h2><span className="small muted">for the test</span></div>
            <ul className="mustknow">{(data.mustKnow || []).map((x, i) => <li key={i}>{x}</li>)}</ul>
            {(data.traps || []).length > 0 && (
              <>
                <div className="section" />
                <div className="section-head"><h2>Common traps</h2></div>
                <div className="stack">
                  {data.traps.map((x, i) => (
                    <div key={i} className="card small">⚠ {x}</div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'Timeline' && data && (
          <div className="timeline">
            {(data.timeline || []).map((t, i) => (
              <div className="tl-item" key={i}>
                <div className="tl-date">{t.date}</div>
                <div className="tl-event">{t.event}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'People & terms' && data && (
          <div className="stack">
            <div>
              <div className="section-head"><h2>Terms</h2></div>
              <div className="grid2">
                {(data.terms || []).map((t, i) => (
                  <div className="term" key={i}><b>{t.term}</b><p>{t.def}</p></div>
                ))}
              </div>
            </div>
            <div style={{ marginTop: 22 }}>
              <div className="section-head"><h2>People</h2></div>
              <div className="grid2">
                {(data.people || []).map((p, i) => (
                  <div className="term" key={i}><b>{p.name}</b><p>{p.role}</p></div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'Debates' && data && (
          <div>
            {(data.debates || []).map((d, i) => (
              <div className="debate" key={i}>
                <div className="q">{d.question}</div>
                {(d.sides || []).map((s, j) => (
                  <div className="side" key={j}>
                    <span className="who">{s.who}</span> <span className="claim">— {s.claim}</span>
                  </div>
                ))}
                {d.whyItMatters && <p className="small muted" style={{ marginTop: 8 }}>Why it matters: {d.whyItMatters}</p>}
              </div>
            ))}
            {(data.debates || []).length === 0 && <div className="empty">No debates recorded for this topic.</div>}
          </div>
        )}

        {tab === 'Seminar Q&A' && data && (
          <div>
            {(data.seminarQA || []).map((qa, i) => (
              <details className="acc" key={i}>
                <summary>{qa.q}</summary>
                <div className="acc-body">{qa.a}</div>
              </details>
            ))}
            {(data.seminarQA || []).length === 0 && <div className="empty">No seminar questions recorded.</div>}
          </div>
        )}

        {tab === 'Readings' && (
          <div>
            {topicReadings.length === 0 && <div className="empty">No reading digests for this topic yet.</div>}
            {topicReadings.length > 0 && (
              <>
                <div className="reading-pick">
                  {topicReadings.map(r => (
                    <button key={r.id} className={cx('btn', currentReading?.id === r.id && 'primary')} onClick={() => setReadingId(r.id)}>
                      {r.title}
                    </button>
                  ))}
                </div>
                {currentReading && (
                  <div className="card">
                    <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
                      <span className="kicker">Reading digest</span>
                      <button className="btn ghost small" onClick={() => onOpenReading(currentReading.id)}>Open full page</button>
                    </div>
                    <Md>{currentReading.text}</Md>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'Flashcards' && (
          <div>
            <p className="muted small">Flashcards built from the exam-style questions of this topic’s readings.</p>
            <div className="row">
              <button className="btn primary" onClick={() => onNav('flashcards', { topic: meta.id })}>Study {topicCards.length} cards</button>
              <span className="small muted">{topicCards.length} available</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* practice tests                                                      */
/* ------------------------------------------------------------------ */

function Practice({ quiz, progress, onSave, onClearMistakes }) {
  const [variantId, setVariantId] = useState(null)
  const [mode, setMode] = useState('practice')
  const variant = (quiz.variants || []).find(v => v.id === variantId)
  const mistakes = progress.mistakes || []

  if (!variant) {
    return (
      <div>
        <div className="kicker">Formative testing assessment</div>
        <h1 className="page-title">Practice tests</h1>
        <p className="lede">{quiz.variants?.length || 0} full mock variants with an explanation for every answer. Practice gives instant feedback; exam mode hides it until the end.</p>
        <div className="section">
          <div className="section-head"><h2>Choose a variant</h2></div>
          <div className="grid2">
            {(quiz.variants || []).map(v => {
              const p = progress.quiz?.[v.id]
              return (
                <div className="card" key={v.id}>
                  <h3>{v.title}</h3>
                  <p className="small muted">{(v.questions || []).length} questions · full answer key</p>
                  <p className="small muted">
                    {p ? `Best score: ${Math.round((p.best / p.total) * 100)}% (${p.best}/${p.total})` : 'Not attempted yet'}
                  </p>
                  <div className="row" style={{ marginTop: 12 }}>
                    <button className="btn primary" onClick={() => { setVariantId(v.id); setMode('practice') }}>Practice</button>
                    <button className="btn" onClick={() => { setVariantId(v.id); setMode('exam') }}>Exam mode</button>
                  </div>
                </div>
              )
            })}
          </div>
          {(!quiz.variants || quiz.variants.length === 0) && <div className="empty">The answer key is still being generated.</div>}
        </div>

        {mistakes.length > 0 && (
          <div className="section">
            <div className="section-head">
              <h2>Mistakes to review</h2>
              <button className="btn ghost" onClick={onClearMistakes}>Clear all</button>
            </div>
            <p className="small muted" style={{ marginTop: -6 }}>Every question you missed in the latest attempt of each variant. Retake a variant and the fixed ones disappear.</p>
            {mistakes.map((m, i) => (
              <details className="acc" key={i}>
                <summary>{m.variant}{m.n}. {m.q}</summary>
                <div className="acc-body">
                  <div className="small" style={{ color: 'var(--bad)', marginBottom: 4 }}>Your answer: {m.your || '—'}</div>
                  <div className="small" style={{ color: 'var(--ok)', marginBottom: 6 }}>Correct: {m.answer}</div>
                  {m.why}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <QuizRunner
      key={variant.id + mode}
      variant={variant}
      mode={mode}
      onExit={() => setVariantId(null)}
      onFinish={(score, total, wrong) => onSave(variant.id, score, total, wrong)}
    />
  )
}

function QuizRunner({ variant, mode, onExit, onFinish }) {
  const qs = variant.questions || []
  const [answers, setAnswers] = useState({})
  const [idx, setIdx] = useState(0)
  const [finished, setFinished] = useState(false)
  const [saved, setSaved] = useState(false)
  const q = qs[idx]

  const score = qs.filter(x => normAnswer(answers[x.n]) === normAnswer(x.answer)).length
  const answered = q ? answers[q.n] != null : false
  const locked = mode === 'practice' && answered
  const correct = q ? normAnswer(q.answer) : ''

  const pick = key => {
    if (!q || locked) return
    setAnswers(a => ({ ...a, [q.n]: key }))
  }

  const next = () => {
    if (idx + 1 >= qs.length) {
      setFinished(true)
      if (!saved) {
        const wrong = qs
          .filter(x => normAnswer(answers[x.n]) !== normAnswer(x.answer))
          .map(x => ({ n: x.n, q: x.q, answer: normAnswer(x.answer), why: x.why, your: normAnswer(answers[x.n]), topic: x.topic, type: x.type }))
        onFinish(score, qs.length, wrong)
        setSaved(true)
      }
    } else setIdx(i => i + 1)
  }

  useEffect(() => {
    const handler = e => {
      if (finished || !q) return
      const k = e.key.toUpperCase()
      const ki = OPTION_KEYS.indexOf(k)
      const num = parseInt(e.key, 10) - 1
      if (OPTION_KEYS.includes(k) && ki < (q.options || []).length) pick(k)
      else if (!Number.isNaN(num) && num >= 0 && num < (q.options || []).length) pick(OPTION_KEYS[num])
      else if (e.key === 'Enter' && answered) next()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  if (finished) {
    const pct = Math.round((score / Math.max(1, qs.length)) * 100)
    const wrong = qs.filter(x => normAnswer(answers[x.n]) !== normAnswer(x.answer))
    return (
      <div className="quiz-wrap">
        <div className="kicker">{variant.title} · result</div>
        <div className="row" style={{ alignItems: 'flex-end', gap: 18, margin: '8px 0 4px' }}>
          <div className="score-big">{pct}%</div>
          <div className="muted" style={{ paddingBottom: 8 }}>{score} / {qs.length} correct</div>
        </div>
        <p className="lede">
          {pct >= 90 ? 'Excellent. You know this material.' : pct >= 75 ? 'Good. Review the misses below and go again.' : 'Not there yet. Read the topic essentials for the misses below, then retake.'}
        </p>
        <div className="row" style={{ margin: '18px 0 26px' }}>
          <button className="btn primary" onClick={onExit}>Back to variants</button>
          <button className="btn" onClick={() => { setAnswers({}); setIdx(0); setFinished(false); setSaved(false) }}>Retake</button>
        </div>
        {wrong.length > 0 && (
          <>
            <h2>Review · {wrong.length} missed</h2>
            <div className="stack" style={{ marginTop: 12 }}>
              {wrong.map(x => (
                <div className="card" key={x.n}>
                  <div className="q-meta">Q{x.n} · {x.topic} · {x.type}</div>
                  <div style={{ margin: '6px 0 10px', fontWeight: 500 }}>{x.q}</div>
                  <div className="small" style={{ color: 'var(--bad)', marginBottom: 4 }}>
                    Your answer: {normAnswer(answers[x.n]) || '—'} {normAnswer(answers[x.n]) ? cleanOption((x.options || [])[OPTION_KEYS.indexOf(normAnswer(answers[x.n]))]) : ''}
                  </div>
                  <div className="small" style={{ color: 'var(--ok)', marginBottom: 8 }}>
                    Correct: {normAnswer(x.answer)} {cleanOption((x.options || [])[OPTION_KEYS.indexOf(normAnswer(x.answer))])}
                  </div>
                  {x.why && <div className="small muted">{x.why}</div>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  if (!q) return <div className="empty">No questions in this variant.</div>

  return (
    <div className="quiz-wrap">
      <div className="quiz-top">
        <button className="btn ghost" onClick={onExit}>← Exit</button>
        <span className="q-meta">{variant.title} · {mode === 'exam' ? 'EXAM MODE' : 'PRACTICE'} · Q{idx + 1}/{qs.length}</span>
      </div>
      <div className="progress"><span style={{ width: `${((idx + (answered ? 1 : 0)) / qs.length) * 100}%` }} /></div>

      <div style={{ marginTop: 24 }}>
        <div className="q-meta">{q.topic} · {q.type}</div>
        <div className="q-text">{q.q}</div>
        <div className="options">
          {(q.options || []).map((o, i) => {
            const key = OPTION_KEYS[i]
            const selected = normAnswer(answers[q.n]) === key
            let cls = 'option'
            if (locked) {
              if (key === correct) cls += ' correct'
              else if (selected) cls += ' wrong'
            } else if (selected) cls += ' selected'
            return (
              <button key={key} className={cls} onClick={() => pick(key)} disabled={locked}>
                <span className="key">{key}</span>
                <span>{cleanOption(o)}</span>
              </button>
            )
          })}
        </div>

        {locked && (
          <div className={cx('feedback', normAnswer(answers[q.n]) === correct ? 'ok' : 'bad')}>
            <b>{normAnswer(answers[q.n]) === correct ? 'Correct.' : 'Not quite.'}</b>{' '}
            {normAnswer(answers[q.n]) !== correct && <>The answer is <b>{correct}</b>. </>}
            {q.why}
          </div>
        )}

        <div className="quiz-foot">
          <div className="row">
            {mode === 'exam' && (
              <>
                <button className="btn" onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0}>← Previous</button>
                <button className="btn" onClick={() => setIdx(i => Math.min(qs.length - 1, i + 1))} disabled={idx === qs.length - 1}>Skip →</button>
              </>
            )}
            <span className="small muted">
              <span className="kbd">1</span>–<span className="kbd">4</span> to answer · <span className="kbd">Enter</span> next
            </span>
          </div>
          <button className="btn primary" onClick={next} disabled={mode !== 'exam' && !answered}>
            {idx + 1 === qs.length ? 'Finish' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* flashcards                                                          */
/* ------------------------------------------------------------------ */

function Flashcards({ cards, initialTopic, progress, setProgress }) {
  const [topic, setTopic] = useState(initialTopic || 'all')
  const [queue, setQueue] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [stats, setStats] = useState({ good: 0, again: 0 })
  const [seen, setSeen] = useState({})

  const available = cards.filter(c => topic === 'all' || c.topic === topic)
  const currentId = queue?.[0]
  const current = cards.find(c => c.id === currentId)

  const start = () => {
    const picked = shuffle(available).slice(0, 20)
    setQueue(picked.map(c => c.id))
    setRevealed(false)
    setStats({ good: 0, again: 0 })
    setSeen({})
  }

  const record = (id, result) => {
    setProgress(p => {
      const old = p.cards?.[id] || { good: 0, again: 0 }
      return { ...p, cards: { ...p.cards, [id]: { ...old, [result]: (old[result] || 0) + 1 } } }
    })
  }

  const answer = result => {
    const id = queue[0]
    record(id, result)
    const n = (seen[id] || 0) + 1
    setSeen(s => ({ ...s, [id]: n }))
    setStats(s => ({ ...s, [result]: s[result] + 1 }))
    setRevealed(false)
    const rest = queue.slice(1)
    setQueue(result === 'again' && n < 2 ? [...rest, id] : rest)
  }

  if (!queue) {
    return (
      <div>
        <div className="kicker">Active recall</div>
        <h1 className="page-title">Flashcards</h1>
        <p className="lede">Every card is an exam-style question pulled from the reading digests. Answer in your head, reveal, then judge yourself honestly.</p>
        <div className="section">
          <div className="section-head"><h2>Pick a deck</h2><span className="small muted">{cards.length} cards total</span></div>
          <div className="row" style={{ marginBottom: 18 }}>
            <button className={cx('btn', topic === 'all' && 'primary')} onClick={() => setTopic('all')}>All topics</button>
            {TOPIC_META.map(t => {
              const n = cards.filter(c => c.topic === t.id).length
              if (!n) return null
              return <button key={t.id} className={cx('btn', topic === t.id && 'primary')} onClick={() => setTopic(t.id)}>{t.id} · {n}</button>
            })}
          </div>
          <button className="btn primary" onClick={start} disabled={available.length === 0}>
            Start · {Math.min(20, available.length)} cards
          </button>
        </div>
      </div>
    )
  }

  if (!current) {
    return (
      <div>
        <h1 className="page-title">Session complete</h1>
        <p className="lede">{stats.good} known · {stats.again} to repeat.</p>
        <div className="row" style={{ marginTop: 16 }}>
          <button className="btn primary" onClick={start}>New session</button>
          <button className="btn" onClick={() => setQueue(null)}>Choose another deck</button>
        </div>
      </div>
    )
  }

  return (
    <div className="fc-stage">
      <div className="fc-card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-source">{current.topic} · {current.source || 'reading'}</span>
          <span className="mono small muted">{queue.length} left</span>
        </div>
        <div className="fc-q">{current.q}</div>
        {revealed ? (
          <div className="fc-a">
            <Md>{current.a}</Md>
          </div>
        ) : (
          <div className="fc-controls">
            <button className="btn primary" onClick={() => setRevealed(true)}>Show answer</button>
          </div>
        )}
        {revealed && (
          <div className="fc-controls">
            <button className="btn" onClick={() => answer('again')}>Again</button>
            <button className="btn primary" onClick={() => answer('good')}>Got it</button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* library & readings                                                  */
/* ------------------------------------------------------------------ */

function ReadingView({ reading, onBack }) {
  return (
    <div>
      <button className="btn ghost" onClick={onBack}>← All readings</button>
      <div className="kicker" style={{ marginTop: 14 }}>{reading.topicId || 'General'} · reading digest</div>
      <h1 className="page-title">{reading.title}</h1>
      <div className="card" style={{ marginTop: 8 }}>
        <Md>{reading.text}</Md>
      </div>
    </div>
  )
}

function Library({ readings, readingId, onOpenReading, onBackReading }) {
  const [q, setQ] = useState('')
  const selected = readings.find(r => r.id === readingId)
  if (selected) return <ReadingView reading={selected} onBack={onBackReading} />

  const query = q.trim().toLowerCase()
  const filtered = readings.filter(r => !query || (r.title + ' ' + r.text).toLowerCase().includes(query))
  const grouped = TOPIC_META.map(t => ({ ...t, items: filtered.filter(r => r.topicId === t.id) })).filter(g => g.items.length)

  return (
    <div>
      <div className="kicker">Full digests · searchable</div>
      <h1 className="page-title">Reading library</h1>
      <p className="lede">Seventeen digests of the assigned literature: thesis, argument, evidence, names, dates, page references and exam-style answers.</p>
      <div className="search" style={{ maxWidth: 420, marginTop: 18 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search inside all readings…" />
      </div>
      <div className="section">
        {grouped.map(g => (
          <div key={g.id} style={{ marginBottom: 24 }}>
            <div className="section-head"><h2>{g.id} · {g.short}</h2><span className="small muted">{g.items.length}</span></div>
            {g.items.map(r => (
              <button key={r.id} className="list-item" onClick={() => onOpenReading(r.id)}>
                <span className="t">{r.title}</span>
                <span className="small muted">open →</span>
              </button>
            ))}
          </div>
        ))}
        {grouped.length === 0 && <div className="empty">Nothing matches “{q}”.</div>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* GRP                                                                 */
/* ------------------------------------------------------------------ */

function GrpPage() {
  return (
    <div>
      <div className="kicker">30% of the final grade</div>
      <h1 className="page-title">Group Research Project</h1>
      <p className="lede">
        Two secondary sources in conversation about one phenomenon, connected to a museum artifact.
        Not a book report: a small contribution to a historiographical debate.
      </p>

      <div className="section">
        <div className="section-head"><h2>The rules</h2></div>
        <div className="card">
          <div className="grid2">
            <div><span className="small muted">Weight</span><div>{GRP_RULES.weight}</div></div>
            <div><span className="small muted">Group</span><div>{GRP_RULES.group}</div></div>
            <div><span className="small muted">Format</span><div>{GRP_RULES.format}</div></div>
            <div><span className="small muted">Museum</span><div>{GRP_RULES.museum}</div></div>
          </div>
        </div>
        <div className="card">
          <h3>Rubric</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <tbody>
              {GRP_RULES.rubric.map(([label, pts]) => (
                <tr key={label} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: '7px 0' }}>{label}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--mono)' }}>{pts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3>Do not forget</h3>
          <ul style={{ margin: 0, paddingLeft: 18 }} className="small">
            {GRP_RULES.notes.map((n, i) => <li key={i} style={{ margin: '3px 0' }}>{n}</li>)}
          </ul>
        </div>
      </div>

      <div className="section">
        <div className="section-head"><h2>The 11 topics</h2><span className="small muted">pick one · no duplicates</span></div>
        <div className="stack">
          {GRP_TOPICS.map(t => (
            <div className="card grp-card" key={t.n}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="n">TOPIC {t.n}</span>
                <span className="pill">{t.scholars}</span>
              </div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 18 }}>{t.title}</div>
              <div className="debate-line">{t.debate}</div>
              <div className="small muted">Museum angle: {t.artifact}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* app                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [route, setRoute] = useState({ view: 'dashboard' })
  const [theme, setTheme] = useStored('hok-theme', 'light')
  const [progress, setProgress] = useStored('hok-progress', { quiz: {}, cards: {}, visited: [] })

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { window.scrollTo(0, 0) }, [route])

  const openTopic = id => {
    setRoute({ view: 'topic', id })
    setProgress(p => (p.visited || []).includes(id) ? p : { ...p, visited: [...(p.visited || []), id] })
  }
  const openReading = id => setRoute({ view: 'library', readingId: id })
  const nav = (view, extra) => setRoute({ view, ...(extra || {}) })

  const saveQuiz = (variantId, score, total, wrong = []) => {
    setProgress(p => {
      const old = p.quiz?.[variantId]
      const rest = (p.mistakes || []).filter(m => m.variant !== variantId)
      return {
        ...p,
        quiz: { ...p.quiz, [variantId]: { best: Math.max(score, old?.best || 0), last: score, total } },
        mistakes: [...rest, ...wrong.map(w => ({ variant: variantId, ...w }))],
      }
    })
  }

  return (
    <div className="app">
      <Sidebar
        route={route}
        onNav={nav}
        onOpenTopic={openTopic}
        onOpenReading={openReading}
        topics={topics}
        readings={readings}
        visited={progress.visited || []}
        theme={theme}
        setTheme={setTheme}
      />
      <main className="main">
        {route.view === 'dashboard' && (
          <Dashboard
            topics={topics}
            readings={readings}
            cards={cards}
            totalQuizQuestions={totalQuizQuestions}
            progress={progress}
            onOpenTopic={openTopic}
            onNav={nav}
          />
        )}
        {route.view === 'topic' && (() => {
          const meta = topics.find(t => t.id === route.id) || topics[0]
          return <TopicPage meta={meta} readings={readings} cards={cards} onNav={nav} onOpenReading={openReading} />
        })()}
        {route.view === 'practice' && (
          <Practice
            quiz={quizData}
            progress={progress}
            onSave={saveQuiz}
            onClearMistakes={() => setProgress(p => ({ ...p, mistakes: [] }))}
          />
        )}
        {route.view === 'flashcards' && (
          <Flashcards
            key={route.topic || 'all'}
            cards={cards}
            initialTopic={route.topic}
            progress={progress}
            setProgress={setProgress}
          />
        )}
        {route.view === 'library' && (
          <Library
            readings={readings}
            readingId={route.readingId}
            onOpenReading={openReading}
            onBackReading={() => setRoute({ view: 'library' })}
          />
        )}
        {route.view === 'grp' && <GrpPage />}
      </main>
    </div>
  )
}
