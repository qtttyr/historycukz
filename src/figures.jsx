import React from 'react'

/* Shared drawing primitives. All figures are hand-drawn SVG that animate in
   (respecting prefers-reduced-motion through CSS). */

const T = ({ x, y, size = 11, fill = 'var(--ink)', anchor = 'start', weight = 400, delay, children }) => (
  <text
    x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight}
    className={delay != null ? 'fade' : undefined}
    style={delay != null ? { '--d': delay } : undefined}
  >
    {children}
  </text>
)

const Box = ({ x, y, w, h, title, sub, delay = 0, accent }) => (
  <g className="fade" style={{ '--d': delay }}>
    <rect x={x} y={y} width={w} height={h} rx="8"
      fill={accent ? 'var(--accent-soft)' : 'var(--surface)'}
      stroke={accent ? 'var(--accent)' : 'var(--line)'} />
    <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 4)} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink)">{title}</text>
    {sub && (Array.isArray(sub) ? sub : [sub]).map((line, i) => (
      <text key={i} x={x + w / 2} y={y + h / 2 + 10 + i * 12} textAnchor="middle" fontSize="9.5" fill="var(--muted)">{line}</text>
    ))}
  </g>
)

const Arrow = ({ d, id, delay = 0, dashed }) => (
  dashed
    ? <path d={d} className="fade" style={{ '--d': delay }} fill="none" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="4 4" markerEnd={`url(#${id})`} />
    : <path d={d} className="draw" style={{ animationDelay: delay }} fill="none" stroke="var(--accent)" strokeWidth="1.5" markerEnd={`url(#${id})`} />
)

const Defs = ({ id }) => (
  <defs>
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" />
    </marker>
  </defs>
)

const Dot = ({ x, y, delay = 0, r = 6 }) => (
  <circle cx={x} cy={y} r={r} fill="var(--accent)" className="pop" style={{ '--d': delay }} />
)

/* ------------------------------------------------------------------ */
/* T1 · Harari's three revolutions                                      */
/* ------------------------------------------------------------------ */
function T1Fig() {
  const nodes = [
    { x: 120, label: 'Cognitive', date: 'c. 70,000 years ago', lines: ['language, shared fictions,', 'cooperation among strangers'] },
    { x: 330, label: 'Agricultural', date: 'c. 10,000 years ago', lines: ['farming, surplus,', 'population and elites'] },
    { x: 540, label: 'Scientific', date: 'c. 500 years ago', lines: ['knowledge, industry,', 'global power'] },
  ]
  return (
    <svg viewBox="0 0 660 280" role="img" aria-label="Harari's three revolutions timeline">
      <Defs id="arrT1" />
      <Arrow d="M40,170 L620,170" id="arrT1" delay="0.1s" />
      {nodes.map((n, i) => (
        <g key={n.label}>
          <Dot x={n.x} y={170} delay={`${0.5 + i * 0.25}s`} />
          <T x={n.x} y={135} anchor="middle" size={13} weight={600} delay={`${0.7 + i * 0.25}s`}>{n.label}</T>
          <T x={n.x} y={198} anchor="middle" size={10} fill="var(--accent)" delay={`${0.8 + i * 0.25}s`}>{n.date}</T>
          {n.lines.map((l, j) => (
            <T key={l} x={n.x} y={216 + j * 13} anchor="middle" size={9.5} fill="var(--muted)" delay={`${0.9 + i * 0.25}s`}>{l}</T>
          ))}
        </g>
      ))}
      <T x={40} y={40} size={11} fill="var(--muted)">one species, three ruptures</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T2 · Türk political model                                           */
/* ------------------------------------------------------------------ */
function T2Fig() {
  return (
    <svg viewBox="0 0 660 300" role="img" aria-label="Turk political model diagram">
      <Defs id="arrT2" />
      <circle cx="330" cy="46" r="26" fill="var(--accent-soft)" stroke="var(--accent)" className="fade" />
      <T x={330} y={46} anchor="middle" size={11} weight={600}>Tengri</T>
      <T x={330} y={58} anchor="middle" size={8.5} fill="var(--muted)">sky god</T>
      <Arrow d="M330,74 L330,96" id="arrT2" delay="0.3s" />
      <Box x={268} y={96} w={124} h={30} title="qut · heavenly fortune" delay="0.5s" accent />
      <Arrow d="M330,128 L330,150" id="arrT2" delay="0.7s" />
      <Box x={250} y={150} w={160} h={44} title="Qaghan" sub="heaven-conceived ruler" delay="0.9s" accent />
      <Arrow d="M248,172 L206,172" id="arrT2" delay="1.1s" />
      <Box x={60} y={150} w={146} h={44} title="törü" sub="law and order" delay="1.2s" />
      <Arrow d="M412,172 L454,172" id="arrT2" delay="1.1s" />
      <Arrow d="M454,184 L412,184" id="arrT2" delay="1.3s" />
      <Box x={454} y={150} w={150} h={44} title="Sogdians" sub="merchants, scribes, envoys" delay="1.2s" />
      <T x={433} y={140} anchor="middle" size={9} fill="var(--muted)" delay="1.5s">symbiosis</T>
      <Arrow d="M330,196 L330,218" id="arrT2" delay="1.4s" />
      <Box x={256} y={218} w={148} h={40} title="el · bodun" sub="people and state" delay="1.5s" />
      <T x={330} y={286} anchor="middle" size={9.5} fill="var(--muted)" delay="1.7s">Ötüken · the sacred centre that legitimised rule</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T3 · From Jochi's ulus to the Kazakh Khanate                         */
/* ------------------------------------------------------------------ */
function T3Fig() {
  const items = [
    ['1227', "Jochi's ulus", 'western lands'],
    ['1240s', 'Golden Horde', 'Sarai · Batu'],
    ['1359-80', 'bulghaq', 'civil war'],
    ['15th c.', "Abulkhair's Uzbeks", 'Syr Darya'],
    ['c. 1465', 'Kerey & Janibek', 'break away'],
    ['16th c.', 'Kazakh Khanate', 'zhüzes emerge'],
  ]
  return (
    <svg viewBox="0 0 660 240" role="img" aria-label="Succession from Jochi's ulus to the Kazakh Khanate">
      <Defs id="arrT3" />
      <path d="M40,120 L620,120" stroke="var(--line)" strokeWidth="1.2" className="draw" />
      {items.map(([date, title, sub], i) => {
        const x = 60 + i * 100
        const up = i % 2 === 0
        return (
          <g key={title}>
            <line x1={x} y1={120} x2={x} y2={up ? 78 : 162} stroke="var(--line)" strokeWidth="1" className="fade" style={{ '--d': `${0.15 * i}s` }} />
            <Dot x={x} y={120} r={4.5} delay={`${0.1 + i * 0.15}s`} />
            <T x={x} y={up ? 38 : 190} anchor="middle" size={10} fill="var(--accent)" delay={`${0.2 + i * 0.15}s`}>{date}</T>
            <T x={x} y={up ? 54 : 206} anchor="middle" size={11.5} weight={600} delay={`${0.2 + i * 0.15}s`}>{title}</T>
            <T x={x} y={up ? 68 : 220} anchor="middle" size={9} fill="var(--muted)" delay={`${0.2 + i * 0.15}s`}>{sub}</T>
          </g>
        )
      })}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T4 · Land norms and the resettlement fund                           */
/* ------------------------------------------------------------------ */
function T4Fig() {
  return (
    <svg viewBox="0 0 660 270" role="img" aria-label="How land norms created a resettlement fund">
      <Defs id="arrT4" />
      <T x={40} y={32} size={11} fill="var(--muted)">land surveyed by the state</T>
      <rect x={40} y={44} width={580} height={54} rx="6" fill="var(--surface)" stroke="var(--line)" className="fade" />
      <rect x={40} y={44} width={250} height={54} rx="6" fill="var(--surface-2)" stroke="var(--line)" className="grow" style={{ '--d': '0.2s' }} />
      <T x={165} y={68} anchor="middle" size={11.5} weight={600} delay="0.5s">household norms</T>
      <T x={165} y={83} anchor="middle" size={9} fill="var(--muted)" delay="0.5s">what a Kazakh household "needs"</T>
      <T x={435} y={68} anchor="middle" size={12} weight={600} delay="0.7s">izlishki · surplus</T>
      <T x={435} y={83} anchor="middle" size={9} fill="var(--muted)" delay="0.7s">everyone else's pasture</T>
      <Arrow d="M435,104 L435,132" id="arrT4" delay="0.9s" />
      <Box x={290} y={132} w={290} h={44} title="Resettlement land fund" sub="given to Russian peasant settlers" delay="1.1s" accent />
      <T x={40} y={170} size={11} fill="var(--muted)">the legal ladder</T>
      {['1822 Regulation', '1868', '1891 Steppe Statute', '1896-1903 Shcherbina', '1906-17 Stolypin'].map((label, i) => {
        const x = 40 + i * 122
        return (
          <g key={label} className="fade" style={{ '--d': `${1.2 + i * 0.12}s` }}>
            <rect x={x} y={182} width={112} height={34} rx={17} fill="var(--surface)" stroke="var(--line)" />
            <text x={x + 56} y={203} textAnchor="middle" fontSize="9.5" fill="var(--ink)">{label}</text>
          </g>
        )
      })}
      <T x={40} y={248} size={9.5} fill="var(--muted)" delay="1.8s">Each norm was a political choice disguised as a measurement (Campbell). Lower norm → bigger fund → more settlers.</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T5 · From revolt to Alash                                           */
/* ------------------------------------------------------------------ */
function T5Fig() {
  const items = [
    ['1773', 'Pugachev'],
    ['1782-97', 'Syrym Datov'],
    ['1836-38', 'Isatai & Makhambet'],
    ['1837-47', 'Kenesary'],
    ['1905', 'Karkaraly petition'],
    ['1916', 'Revolt'],
    ['1917-20', 'Alash Orda'],
  ]
  return (
    <svg viewBox="0 0 660 260" role="img" aria-label="Timeline of Kazakh resistance from Pugachev to Alash">
      <Defs id="arrT5" />
      <Arrow d="M30,130 L630,130" id="arrT5" delay="0.1s" />
      {items.map(([date, label], i) => {
        const x = 55 + i * 91
        const up = i % 2 === 0
        return (
          <g key={label}>
            <line x1={x} y1={130} x2={x} y2={up ? 96 : 164} stroke="var(--line)" className="fade" style={{ '--d': `${0.2 + i * 0.12}s` }} />
            <Dot x={x} y={130} r={4.5} delay={`${0.15 + i * 0.12}s`} />
            <T x={x} y={up ? 78 : 186} anchor="middle" size={10} fill="var(--accent)" delay={`${0.2 + i * 0.12}s`}>{date}</T>
            <T x={x} y={up ? 92 : 200} anchor="middle" size={9.5} weight={600} delay={`${0.2 + i * 0.12}s`}>{label}</T>
          </g>
        )
      })}
      <T x={330} y={240} anchor="middle" size={9.5} fill="var(--muted)" delay="1.2s">each wave answered land seizures, administrative reform and broken promises</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T6 · Alash: the staircase from petition to autonomy                 */
/* ------------------------------------------------------------------ */
function T6Fig() {
  const steps = [
    ['1905', 'Karkaraly petition', '12,767 signatures'],
    ['Feb 1917', 'Revolution', 'congresses, councils'],
    ['Dec 1917', 'Alash Orda', 'autonomy declared'],
    ['1918-19', 'Civil war', 'balancing Siberia, Whites'],
    ['Mar 1920', 'Dissolved', 'soviets take over'],
  ]
  return (
    <svg viewBox="0 0 660 280" role="img" aria-label="Alash staircase from the 1905 petition to the 1920 dissolution">
      {steps.map(([date, title, sub], i) => {
        const w = 108
        const x = 30 + i * 122
        const h = 54 + i * 30
        const y = 232 - h
        return (
          <g key={title} className="fade" style={{ '--d': `${0.2 + i * 0.25}s` }}>
            <rect x={x} y={y} width={w} height={h} rx="6" fill={i === steps.length - 1 ? 'var(--surface-2)' : 'var(--accent-soft)'} stroke={i === steps.length - 1 ? 'var(--line)' : 'var(--accent)'} />
            <text x={x + w / 2} y={y + 18} textAnchor="middle" fontSize="9.5" fill="var(--accent)" fontWeight="600">{date}</text>
            <text x={x + w / 2} y={y + 33} textAnchor="middle" fontSize="10.5" fill="var(--ink)" fontWeight="600">{title}</text>
            {sub.split(' ').length <= 3
              ? <text x={x + w / 2} y={y + 47} textAnchor="middle" fontSize="8.5" fill="var(--muted)">{sub}</text>
              : <text x={x + w / 2} y={y + 47} textAnchor="middle" fontSize="8.5" fill="var(--muted)">{sub}</text>}
          </g>
        )
      })}
      <T x={30} y={262} size={9.5} fill="var(--muted)" delay="1.7s">the movement grows, then is absorbed by the Soviet state</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T7 · The famine mechanism                                          */
/* ------------------------------------------------------------------ */
function T7Fig() {
  return (
    <svg viewBox="0 0 660 300" role="img" aria-label="Mechanism of the 1930-33 Kazakh famine">
      <Defs id="arrT7" />
      <Box x={20} y={50} w={140} h={54} title="Moscow plan" sub={['meat and grain for', 'the Five-Year Plan']} delay="0.2s" />
      <Arrow d="M160,77 L196,77" id="arrT7" delay="0.5s" />
      <Box x={196} y={50} w={150} h={54} title="Requisitions" sub={['livestock, meat,', 'grain from Kazakhs']} delay="0.7s" />
      <Arrow d="M346,77 L382,77" id="arrT7" delay="0.9s" />
      <Box x={382} y={50} w={150} h={54} title="Herd collapse" sub={['jüt, slaughter,', 'forced sedentarisation']} delay="1.1s" />
      <Arrow d="M532,77 L568,77" id="arrT7" delay="1.3s" />
      <Box x={568} y={50} w={72} h={54} title="Famine" sub={['1930-33']} delay="1.5s" accent />
      <path d="M600,104 C600,140 300,140 270,104" className="fade" style={{ '--d': '1.7s' }} fill="none" stroke="var(--accent)" strokeWidth="1.3" strokeDasharray="4 4" markerEnd="url(#arrT7)" />
      <T x={430} y={150} anchor="middle" size={9.5} fill="var(--muted)" delay="1.8s">quotas continue despite the famine</T>
      <Box x={180} y={176} w={300} h={52} title="Asharshylyk" sub={['about 1.5 million Qazaq deaths (Pianciola);', 'hundreds of thousands fled']} delay="1.9s" />
      <T x={20} y={262} size={10} fill="var(--muted)" delay="2.1s">Pianciola: extraction of livestock for the centre.</T>
      <T x={20} y={276} size={10} fill="var(--muted)" delay="2.2s">Cameron: modernisation and hostility to nomadic-Muslim identity.</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T8 · Virgin Lands and de-Stalinisation                              */
/* ------------------------------------------------------------------ */
function T8Fig() {
  return (
    <svg viewBox="0 0 660 290" role="img" aria-label="Virgin Lands flow and de-Stalinisation">
      <Defs id="arrT8" />
      <Box x={20} y={40} w={140} h={50} title="1953-54" sub="Moscow decides" delay="0.2s" />
      <Arrow d="M160,65 L196,65" id="arrT8" delay="0.5s" />
      <Box x={196} y={40} w={140} h={50} title="Recruitment" sub="putevki, not all volunteers" delay="0.7s" />
      <Arrow d="M336,65 L372,65" id="arrT8" delay="0.9s" />
      <Box x={372} y={40} w={150} h={50} title="Akmolinsk" sub="renamed Tselinograd 1960" delay="1.1s" />
      <Arrow d="M522,65 L558,65" id="arrT8" delay="1.3s" />
      <Box x={558} y={40} w={82} h={50} title="Mix" sub="settlers + exiles" delay="1.5s" accent />
      <Box x={196} y={130} w={330} h={44} title="Ethnic friction, 1954-57" sub="fights between Virgin Landers and deported Chechens, Ingush, Germans" delay="1.7s" />
      <Arrow d="M599,90 C599,115 560,124 528,130" id="arrT8" delay="1.6s" />
      <Arrow d="M361,174 L361,196" id="arrT8" delay="2.0s" />
      <Box x={196} y={196} w={330} h={44} title="A shared local identity" sub="“there was nothing here before” · friendship on paper vs in life" delay="2.2s" />
      <Box x={20} y={130} w={140} h={44} title="1956" sub="Secret Speech" delay="1.7s" />
      <Arrow d="M160,152 L196,152" id="arrT8" dashed delay="1.9s" />
      <T x={20} y={252} size={9.5} fill="var(--muted)" delay="2.4s">De-Stalinisation in Kazakhstan was quiet: the Party produced the silence (Wojnowski).</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T9 · Pillars of independent Kazakhstan                              */
/* ------------------------------------------------------------------ */
function T9Fig() {
  const pillars = [
    ['Statehood', 'constitution, presidency'],
    ['Economy', 'market, resources'],
    ['Society', 'ethnic balance, Assembly'],
    ['Foreign policy', 'nuclear renunciation, multi-vector'],
  ]
  return (
    <svg viewBox="0 0 660 300" role="img" aria-label="Pillars of independent Kazakhstan">
      <polygon points="330,26 590,96 70,96" fill="var(--accent-soft)" stroke="var(--accent)" className="roof" />
      <T x={330} y={72} anchor="middle" size={13} weight={600} delay="0.3s">Independence · 1991</T>
      {pillars.map(([title, sub], i) => {
        const x = 80 + i * 130
        return (
          <g key={title} className="fade" style={{ '--d': `${0.5 + i * 0.2}s` }}>
            <rect x={x} y={110} width={110} height={110} rx="4" fill="var(--surface)" stroke="var(--line)" />
            <text x={x + 55} y={140} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--ink)">{title}</text>
            {sub.split(', ').map((s, j) => (
              <text key={j} x={x + 55} y={160 + j * 14} textAnchor="middle" fontSize="9" fill="var(--muted)">{s}</text>
            ))}
          </g>
        )
      })}
      <rect x={70} y={228} width={510} height={18} rx="3" fill="var(--surface-2)" stroke="var(--line)" className="fade" style={{ '--d': '1.4s' }} />
      <T x={325} y={241} anchor="middle" size={10} fill="var(--muted)" delay="1.5s">history &amp; memory · mythologised past, invented traditions (Galiev)</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* T10 · Multi-vector foreign policy                                   */
/* ------------------------------------------------------------------ */
function T10Fig() {
  const nodes = [
    ['Russia', 330, 40],
    ['China', 545, 95],
    ['Central Asia', 545, 205],
    ['Turkic world', 330, 260],
    ['West & others', 115, 205],
    ['US', 115, 95],
  ]
  return (
    <svg viewBox="0 0 660 300" role="img" aria-label="Kazakhstan's multi-vector foreign policy">
      <Defs id="arrT10" />
      <circle cx="330" cy="150" r="92" fill="none" stroke="var(--line)" strokeDasharray="3 6" className="spin-slow" />
      <circle cx="330" cy="150" r="38" fill="var(--accent-soft)" stroke="var(--accent)" className="fade" />
      <T x={330} y={150} anchor="middle" size={11.5} weight={600}>Kazakhstan</T>
      <T x={330} y={163} anchor="middle" size={8.5} fill="var(--muted)">multi-vector</T>
      {nodes.map(([label, x, y], i) => (
        <g key={label}>
          <line x1={330} y1={150} x2={x} y2={y} stroke="var(--accent)" strokeWidth="1" className="draw" style={{ animationDelay: `${0.3 + i * 0.12}s` }} opacity="0.45" />
          <g className="fade" style={{ '--d': `${0.5 + i * 0.12}s` }}>
            <rect x={x - 52} y={y - 14} width={104} height={28} rx={14} fill="var(--surface)" stroke="var(--line)" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fill="var(--ink)">{label}</text>
          </g>
        </g>
      ))}
      <T x={330} y={290} anchor="middle" size={9} fill="var(--muted)" delay="1.4s">UN · OSCE · CICA · SCO · EAEU · CSTO</T>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Course arc (dashboard)                                              */
/* ------------------------------------------------------------------ */
export function CourseArc({ onOpenTopic }) {
  const eras = [
    ['Origins &', 'steppe empires', 'prehistory–8th c.', 'T1'],
    ['Mongol era &', 'Kazakh Khanate', '13th–18th c.', 'T3'],
    ['Russian', 'empire', '18th c.–1917', 'T4'],
    ['Soviet', 'century', '1917–1991', 'T7'],
    ['Independent', 'Kazakhstan', '1991–today', 'T9'],
  ]
  return (
    <svg viewBox="0 0 660 110" role="img" aria-label="Course arc by era">
      {eras.map(([l1, l2, years, id], i) => {
        const x = 20 + i * 126
        return (
          <g key={id} className="fade arc-seg" style={{ '--d': `${0.15 + i * 0.14}s` }}
             onClick={() => onOpenTopic?.(id)} role="button" tabIndex={0}>
            <rect x={x} y={28} width={116} height={44} rx="7"
              fill={i % 2 ? 'var(--surface)' : 'var(--accent-soft)'}
              stroke={i % 2 ? 'var(--line)' : 'var(--accent)'} />
            <text x={x + 58} y={47} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink)">{l1}</text>
            <text x={x + 58} y={60} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink)">{l2}</text>
            <text x={x + 58} y={88} textAnchor="middle" fontSize="8.5" fill="var(--muted)">{years}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ------------------------------------------------------------------ */

const FIGURES = {
  T1: { Comp: T1Fig, caption: 'Harari’s three ruptures. Each one changed how many humans could cooperate, and with whom.' },
  T2: { Comp: T2Fig, caption: 'The Türk political model: heaven gives qut to the qaghan, who upholds törü over the el, in symbiosis with Sogdian administrators.' },
  T3: { Comp: T3Fig, caption: 'State forms succeed each other: Jochi’s ulus, the Golden Horde, civil war, the Uzbek khanate, the breakaway, the Kazakh Khanate.' },
  T4: { Comp: T4Fig, caption: 'How statistics turned pasture into a settlement fund: household norms were subtracted, and the surplus handed to settlers.' },
  T5: { Comp: T5Fig, caption: 'Revolts are not isolated episodes: each answered the same pressures of land seizure and administrative reform.' },
  T6: { Comp: T6Fig, caption: 'Alash climbs from a 1905 petition to a declared autonomy, then is dissolved by the Soviet state in 1920.' },
  T7: { Comp: T7Fig, caption: 'The famine mechanism. Extraction and identity politics are the two competing explanations in the course readings.' },
  T8: { Comp: T8Fig, caption: 'Virgin Lands and de-Stalinisation together remade Kazakhstani society in the 1950s.' },
  T9: { Comp: T9Fig, caption: 'Independent statehood rests on several pillars at once: institutions, economy, society, foreign policy, memory.' },
  T10: { Comp: T10Fig, caption: 'Multi-vector policy: many partners, many institutions, no single alliance.' },
}

export function TopicFigure({ topicId }) {
  const f = FIGURES[topicId]
  if (!f) return null
  const { Comp, caption } = f
  return (
    <figure className="fig">
      <Comp />
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export function TopicPhoto({ topicId, photo }) {
  if (!photo) return null
  return (
    <figure className="photo">
      <img src={photo.src} alt={photo.caption} loading="lazy" />
      <figcaption>{photo.caption} · image: {photo.credit}</figcaption>
    </figure>
  )
}
