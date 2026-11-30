import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { formatDate, formatTime, pct } from '@/lib/format'

type Student = {
  nat_id: number
  iatc_id: number
  name: string | null
  class: string | null
  curriculum: string | null
  specialization: string | null
  status: string | null
  program: string | null
  shift: string | null
  instructor_name: string | null
  exams_taken: number
  exams_passed: number
  attempts: number
  last_exam_date: string | null
}

type Attempt = {
  id: string
  exam: string | null
  exam_long: string | null
  module: string | null
  type: string | null
  date: string | null
  session: string | null
  score: number
  capped_score: number | null
  result: string
  attempt_index: number | null
  score_index: number | null
  comments: string | null
}

function ResultBadge({ result }: { result: string }) {
  const pass = result === 'PASS'
  return <span className={`badge ${pass ? 'pass' : 'fail'}`}>{result}</span>
}

export default async function StudentPage({
  params,
}: {
  params: Promise<{ natId: string }>
}) {
  const { natId } = await params
  if (!/^\d+$/.test(natId)) notFound()

  const supabase = await createClient()

  const [{ data: student }, { data: attemptsData, error }] = await Promise.all([
    supabase.from('app_students').select('*').eq('nat_id', natId).maybeSingle(),
    supabase
      .from('app_student_results')
      .select(
        'id, exam, exam_long, module, type, date, session, score, capped_score, result, attempt_index, score_index, comments'
      )
      .eq('nat_id', natId)
      .order('date', { ascending: false, nullsFirst: false })
      .order('session', { ascending: false, nullsFirst: false }),
  ])

  if (!student) notFound()
  const s = student as Student
  const attempts = (attemptsData ?? []) as Attempt[]

  // Best attempt per exam: highest score, most recent on a tie
  const bestByExam = new Map<string, Attempt>()
  for (const a of attempts) {
    const key = a.exam ?? '(unknown)'
    const current = bestByExam.get(key)
    if (!current || a.score > current.score) bestByExam.set(key, a)
  }
  const best = [...bestByExam.values()].sort((a, b) =>
    (a.exam ?? '').localeCompare(b.exam ?? '')
  )
  const outstanding = best.filter((a) => a.result !== 'PASS')

  return (
    <>
      <p className="crumbs">
        <Link href="/students">← Students</Link>
      </p>

      <div className="page-head">
        <div>
          <h1>{s.name ?? '(no name)'}</h1>
          <p className="muted">
            IATC {s.iatc_id} · National ID {s.nat_id}
          </p>
        </div>
      </div>

      <section className="stats">
        <div className="stat">
          <span className="stat-label">Exams passed</span>
          <span className="stat-value">
            {s.exams_passed} / {s.exams_taken}
          </span>
          <span className="muted">{pct(s.exams_passed, s.exams_taken)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Not yet passed</span>
          <span className={`stat-value ${outstanding.length ? 'warn' : ''}`}>
            {outstanding.length}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Total attempts</span>
          <span className="stat-value">{s.attempts}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Last exam</span>
          <span className="stat-value small">{formatDate(s.last_exam_date)}</span>
        </div>
      </section>

      <section className="card details">
        <dl>
          <div><dt>Class</dt><dd>{s.class ?? '—'}</dd></div>
          <div><dt>Curriculum</dt><dd>{s.curriculum ?? '—'}</dd></div>
          <div><dt>Specialization</dt><dd>{s.specialization ?? '—'}</dd></div>
          <div><dt>Program</dt><dd>{s.program ?? '—'}</dd></div>
          <div><dt>Shift</dt><dd>{s.shift ?? '—'}</dd></div>
          <div><dt>Status</dt><dd>{s.status ?? '—'}</dd></div>
          <div><dt>Instructor</dt><dd>{s.instructor_name ?? '—'}</dd></div>
        </dl>
      </section>

      {error && <p className="error">Could not load results: {error.message}</p>}

      <h2>Best result per exam</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Exam</th>
              <th>Title</th>
              <th>Module</th>
              <th className="num">Best score</th>
              <th>Result</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {best.map((a) => (
              <tr key={a.id}>
                <td className="mono">{a.exam}</td>
                <td>{a.exam_long ?? '—'}</td>
                <td>{a.module ?? '—'}</td>
                <td className="num">{a.score}</td>
                <td><ResultBadge result={a.result} /></td>
                <td>{formatDate(a.date)}</td>
              </tr>
            ))}
            {best.length === 0 && (
              <tr><td colSpan={6} className="empty">No exam results yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <h2>All attempts</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Session</th>
              <th>Exam</th>
              <th>Type</th>
              <th className="num">Attempt</th>
              <th className="num">Score</th>
              <th>Result</th>
              <th>Comments</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a) => (
              <tr key={a.id}>
                <td>{formatDate(a.date)}</td>
                <td>{formatTime(a.session)}</td>
                <td className="mono">{a.exam}</td>
                <td>{a.type ?? '—'}</td>
                <td className="num">{a.attempt_index ?? '—'}</td>
                <td className="num">{a.score}</td>
                <td><ResultBadge result={a.result} /></td>
                <td className="muted">{a.comments ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
