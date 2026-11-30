import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/format'

type ExamRow = {
  exam: string
  exam_long: string | null
  curriculum: string | null
  module: string | null
  attempts: number
  candidates: number
  candidates_passed: number
  attempt_pass_rate: number | null
  candidate_pass_rate: number | null
  avg_score: number | null
  last_sat: string | null
}

export default async function ExamsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; curriculum?: string }>
}) {
  const sp = await searchParams
  const q = (sp.q ?? '').trim().toLowerCase()
  const curriculum = sp.curriculum ?? ''

  const supabase = await createClient()
  const { data, error } = await supabase.from('app_exam_summary').select('*').order('exam')
  const all = (data ?? []) as ExamRow[]

  const curricula = [...new Set(all.map((e) => e.curriculum).filter(Boolean))].sort() as string[]

  const exams = all.filter(
    (e) =>
      (!curriculum || e.curriculum === curriculum) &&
      (!q ||
        e.exam.toLowerCase().includes(q) ||
        (e.exam_long ?? '').toLowerCase().includes(q) ||
        (e.module ?? '').toLowerCase().includes(q))
  )

  const totalAttempts = exams.reduce((n, e) => n + Number(e.attempts), 0)

  return (
    <>
      <div className="page-head">
        <h1>Exams</h1>
        <form className="search">
          <input name="q" defaultValue={sp.q ?? ''} placeholder="Exam code, title or module" />
          <select name="curriculum" defaultValue={curriculum}>
            <option value="">All curricula</option>
            {curricula.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="submit" className="button">
            Filter
          </button>
        </form>
      </div>

      {error && <p className="error">Could not load exams: {error.message}</p>}

      <p className="muted">
        {exams.length} exams · {totalAttempts.toLocaleString()} attempts
      </p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Exam</th>
              <th>Title</th>
              <th>Curriculum</th>
              <th>Module</th>
              <th className="num">Candidates</th>
              <th className="num">Attempts</th>
              <th className="num">Avg score</th>
              <th className="num" title="Share of all attempts that passed">Attempt pass rate</th>
              <th className="num" title="Share of students who have passed at least once">Candidate pass rate</th>
              <th>Last sat</th>
            </tr>
          </thead>
          <tbody>
            {exams.map((e) => {
              const rate = e.candidate_pass_rate ?? 0
              return (
                <tr key={e.exam}>
                  <td className="mono">{e.exam}</td>
                  <td>{e.exam_long ?? <span className="muted">not in exam list</span>}</td>
                  <td>{e.curriculum ?? '—'}</td>
                  <td>{e.module ?? '—'}</td>
                  <td className="num">{Number(e.candidates).toLocaleString()}</td>
                  <td className="num">{Number(e.attempts).toLocaleString()}</td>
                  <td className="num">{e.avg_score ?? '—'}</td>
                  <td className="num">{e.attempt_pass_rate ?? '—'}%</td>
                  <td className="num">
                    <span className="bar">
                      <span
                        className={`bar-fill ${rate < 70 ? 'low' : ''}`}
                        style={{ width: `${rate}%` }}
                      />
                    </span>
                    {e.candidate_pass_rate ?? '—'}%
                  </td>
                  <td>{formatDate(e.last_sat)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
