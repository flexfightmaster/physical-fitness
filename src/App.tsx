import { phaseFor, type Programme } from './programme'
import { kneeTo10k } from './programmes/knee-to-10k'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function parseDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

const fmt = (d: Date) => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })

function today() {
  const t = new Date()
  return new Date(t.getFullYear(), t.getMonth(), t.getDate())
}

function currentWeek(p: Programme) {
  const diff = Math.floor((today().getTime() - parseDate(p.startDate).getTime()) / 86400000)
  if (diff < 0) return -1
  return Math.min(Math.floor(diff / 7), p.weeks.length - 1)
}

// Phase 0: a read-only view of the first programme, proving the data model.
// Logging, check-ins and storage come in Phase 1 (see the wiki overview).
export default function App() {
  const p = kneeTo10k
  const start = parseDate(p.startDate)
  const cw = currentWeek(p)
  const daysLeft = p.goal ? Math.max(0, Math.round((parseDate(p.goal.date).getTime() - today().getTime()) / 86400000)) : null

  return (
    <main className="shell">
      <header>
        <div className="eyebrow">Physical Fitness</div>
        <h1>{p.name}</h1>
        {p.goal && (
          <p className="sub">
            {p.goal.label} · {fmt(parseDate(p.goal.date))} · {daysLeft} days to go
          </p>
        )}
      </header>

      {p.rule && (
        <div className="rule">
          <strong>{p.rule.title}</strong> {p.rule.text}
        </div>
      )}

      <p className="notice">Preview: the plan is read-only. Logging arrives in Phase 1.</p>

      {p.weeks.map((w, i) => {
        const layout = p.layouts[w.layout ?? 'standard']
        const phase = phaseFor(p, i)
        return (
          <section key={i} className={'week' + (i === cw ? ' current' : '') + (i < cw ? ' past' : '')}>
            <div className="wk-head">
              <span className="wk-num">Wk {i}</span>
              <span className="wk-date">from {fmt(addDays(start, i * 7))}</span>
              <span className="pills">
                {i === cw && <span className="pill now">This week</span>}
                {w.modifier?.kind === 'deload' && <span className="pill deload">Deload · {w.modifier.maxSets} sets</span>}
                {w.modifier?.kind === 'race' && <span className="pill race">Race week</span>}
                {phase && phase.fromWeek === i && <span className="pill phase">{phase.name}</span>}
              </span>
            </div>
            <div className="sessions">
              {layout.map((s) => (
                <div key={s.slot} className={'sess' + (s.kind === 'rest' ? ' rest' : '')}>
                  <span className="lbl">
                    {DAYS[s.day]} {fmt(addDays(start, i * 7 + s.day))}
                  </span>
                  <span className="ttl">{s.title}</span>
                  {s.kind !== 'rest' && (
                    <span className="what">
                      {[s.run != null ? w.runs[s.run] : null, s.what].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )
      })}

      <footer className="build">Build {__BUILD_TIME__}</footer>
    </main>
  )
}
