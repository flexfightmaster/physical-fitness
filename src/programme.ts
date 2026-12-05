// The programme model: a training plan is data, not code.
// Generalised from the Knee to 10K artifact (see the wiki page
// fitness-programme-model). Nothing here is tied to one plan.

/** What one set of an exercise is measured in. */
export type ExerciseUnit = 'reps' | 'sec'

export interface Exercise {
  id: string
  name: string
  unit: ExerciseUnit
  /** Per-side label shown after the target, e.g. "leg" gives "3 x 10 / leg". */
  side?: 'leg' | 'side' | 'arm'
  /** Whether a weight is logged for each set. Weights are always stored in kg. */
  load: boolean
  /** Label for the weight field when it is not a plain load (e.g. assistance). */
  loadLabel?: string
  cue: string
  /** Swap for a hotel gym or no equipment. */
  alt?: string
}

/** One line of a session: [exercise id, sets, target reps or seconds as text]. */
export type Prescription = [exercise: string, sets: number, target: string]

/** A strength phase covers a week range and prescribes each session block. */
export interface Phase {
  name: string
  fromWeek: number
  toWeek: number
  note: string
  blocks: Record<string, Prescription[]>
}

export type SessionKind = 'run' | 'strength' | 'run+strength' | 'rest'

/** One day in a weekly layout. */
export interface SessionTemplate {
  /** Stable within the programme, e.g. "r1", "s2". Combined with the week to make a session id. */
  slot: string
  /** 0 = Monday. */
  day: number
  title: string
  kind: SessionKind
  /** Fixed description; for runs the week's run text is used instead. */
  what?: string
  /** Index into the week's run descriptions. */
  run?: number
  /** Key into the current phase's blocks. */
  block?: string
  /** Check-ins asked on this session. */
  checkIns?: string[]
}

/** A week-level modifier. A deload caps every block's sets. */
export interface WeekModifier {
  kind: 'deload' | 'race' | 'restart'
  maxSets?: number
}

export interface Week {
  /** Run descriptions, indexed by SessionTemplate.run. */
  runs: string[]
  /** Which weekly layout this week uses; defaults to "standard". */
  layout?: string
  modifier?: WeekModifier
}

/**
 * A check-in is a symptom or readiness question attached to sessions.
 * flagWhen decides whether an answer holds progression.
 */
export type CheckIn =
  | { id: string; label: string; kind: 'scale'; min: number; max: number; flagAbove: number }
  | { id: string; label: string; kind: 'choice'; options: [value: string, label: string][]; flagOn: string[] }

/** What a flag means for the plan, shown to the user. */
export interface ProgressionRule {
  title: string
  text: string
  /** Instruction shown on a session when a check-in on it is flagged. */
  onFlag: string
}

export interface Programme {
  id: string
  name: string
  /** ISO date of the Monday of week 0. */
  startDate: string
  goal?: { label: string; date: string }
  weeks: Week[]
  layouts: Record<string, SessionTemplate[]>
  phases: Phase[]
  exercises: Record<string, Exercise>
  checkIns: CheckIn[]
  rule?: ProgressionRule
}

// ---- Logs. Keyed by session, but every set is filed under an exercise id so
// "last time" works across sessions, programmes and plan recuts.

export interface SetLog {
  reps: number | null
  /** Always kilograms; the display unit is a preference. */
  kg: number | null
}

export interface SessionLog {
  programmeId: string
  /** `${programmeId}:w${week}:${slot}` */
  sessionId: string
  /** ISO date the session was actually done. */
  date: string
  /** false while in progress (autosaved draft), true once marked done. */
  done: boolean
  checkIns: Record<string, number | string>
  exercises: Record<string, SetLog[]>
  note: string
  updated: string
}

export const sessionId = (programmeId: string, week: number, slot: string) =>
  `${programmeId}:w${String(week).padStart(2, '0')}:${slot}`

export function phaseFor(p: Programme, week: number): Phase | undefined {
  return p.phases.find((ph) => week >= ph.fromWeek && week <= ph.toWeek)
}

/** The prescription for one block in one week, with the week's modifier applied. */
export function prescriptionFor(p: Programme, week: number, block: string): Prescription[] {
  const rows = phaseFor(p, week)?.blocks[block] ?? []
  const cap = p.weeks[week]?.modifier?.maxSets
  return cap ? rows.map(([e, sets, t]) => [e, Math.min(sets, cap), t]) : rows
}

export function isFlagged(p: Programme, log: SessionLog | undefined): boolean {
  if (!log?.done) return false
  return p.checkIns.some((c) => {
    const v = log.checkIns[c.id]
    if (v == null) return false
    return c.kind === 'scale' ? Number(v) > c.flagAbove : c.flagOn.includes(String(v))
  })
}

/** The most recent earlier log of an exercise, from any session. */
export function lastFor(logs: SessionLog[], exercise: string, before: string): SetLog[] | undefined {
  return logs
    .filter((l) => l.date < before && l.exercises[exercise]?.some((s) => s.reps != null))
    .sort((a, b) => b.date.localeCompare(a.date))[0]?.exercises[exercise]
}
