import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatDate, pct } from '@/lib/format'

type StudentRow = {
  nat_id: number
  iatc_id: number
  name: string | null
  class: string | null
  curriculum: string | null
  specialization: string | null
  status: string | null
  exams_taken: number
  exams_passed: number
  attempts: number
  last_exam_date: string | null
}

const COLUMNS =
  'nat_id, iatc_id, name, class, curriculum, specialization, status, exams_taken, exams_passed, attempts, last_exam_date'

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const q = ((await searchParams).q ?? '').trim()
  const supabase = await createClient()

  let query = supabase.from('app_students').select(COLUMNS).limit(50)

  if (q && /^\d+$/.test(q)) {
    // Digits: match national ID or IATC ID exactly
    query = query.or(`nat_id.eq.${q},iatc_id.eq.${q}`)
  } else if (q) {
    // Text: match name, or class code
    const safe = q.replace(/[,()%*]/g, ' ')
    query = query.or(`name.ilike.%${safe}%,class.ilike.%${safe}%`).order('name')
  } else {
    // No search: most recently examined students
    query = query.order('last_exam_date', { ascending: false, nullsFirst: false })
  }

  const { data, error } = await query
  const students = (data ?? []) as StudentRow[]

  return (
    <>
      <div className="page-head">
        <h1>Students</h1>
        <form className="search">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by name, class, national ID or IATC ID"
            autoFocus
          />
          <button type="submit" className="button">
            Search
          </button>
        </form>
      </div>

      {error && <p className="error">Could not load students: {error.message}</p>}

      <p className="muted">
        {q
          ? `${students.length}${students.length === 50 ? '+' : ''} result(s) for “${q}”`
          : 'Most recently examined students'}
      </p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>IATC ID</th>
              <th>National ID</th>
              <th>Class</th>
              <th>Curriculum</th>
              <th>Status</th>
              <th className="num">Exams passed</th>
              <th className="num">Attempts</th>
              <th>Last exam</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.nat_id}>
                <td>
                  <Link href={`/students/${s.nat_id}`}>{s.name ?? '(no name)'}</Link>
                </td>
                <td>{s.iatc_id}</td>
                <td>{s.nat_id}</td>
                <td>{s.class ?? '—'}</td>
                <td>{s.curriculum ?? '—'}</td>
                <td>{s.status ?? '—'}</td>
                <td className="num">
                  {s.exams_passed} / {s.exams_taken}{' '}
                  <span className="muted">({pct(s.exams_passed, s.exams_taken)})</span>
                </td>
                <td className="num">{s.attempts}</td>
                <td>{formatDate(s.last_exam_date)}</td>
              </tr>
            ))}
            {students.length === 0 && !error && (
              <tr>
                <td colSpan={9} className="empty">
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
