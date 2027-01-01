import { StudentAnswers } from './StudentAnswers'
import { Icon } from '../../components/icons'
import { card, Button, Empty, Table } from '../../components/ui'
import { Title, Stats } from '../../components/layout'
import { StatusBadge } from '../student/StatusBadge'
import { courseName, scorePct } from '../shared/academics'
import { personName, type Data } from '../../types'

export function ExamResults({ data, examId, back }: { data: Data; examId: string; back: () => void }) {
  const [id, studentId] = examId.split('-')
  if (studentId) return <StudentAnswers examId={id} studentId={studentId} />
  const exam = data.exams.find(e => e.id === id)
  const backButton = <Button kind="ghost" className="mb-3 px-0" onClick={back}><Icon name="back" size={17} /> Back to exams</Button>
  if (!exam) return <>{backButton}<div className={card}><Empty text="Exam not found." /></div></>

  const course = data.courses.find(c => c.id === exam.course)
  const results = data.results.filter(r => r.exam === exam.id).sort((a, b) => b.score - a.score)
  // Same rule as everywhere else: the percentage must reach MinDegree / MaxDegree
  const min = course?.maxDegree && course.minDegree != null ? course.minDegree * exam.total : undefined
  const max = course?.maxDegree ?? 0
  const passed = min == null ? null : results.filter(r => r.score * max >= min).length
  const total = results.reduce((sum, r) => sum + r.score, 0)
  const items = [
    { title: 'Submissions', value: results.length, icon: 'check', note: 'Submitted attempts' },
    { title: 'Average score', value: results.length ? scorePct(total, exam.total * results.length) : '—', icon: 'trend', note: 'Across submissions' },
    { title: 'Passed', value: passed ?? '—', icon: 'check', note: passed == null ? 'No minimum degree' : `${results.length - passed} failed` },
  ]

  return <>
    {backButton}
    <Title title={exam.name} sub={`${courseName(data, exam.course)} · ${new Date(exam.start ?? exam.date).toLocaleString()} · ${exam.total} marks · ${exam.duration} minutes`} />
    <div className="grid gap-5">
      <Stats items={items} />
      <div className={card}><div className="overflow-x-auto"><Table headers={['Student', 'Mark', 'Percentage', 'Status', 'Answers']} empty="No submissions for this exam yet." rows={results.map(r => ({
        id: r.id,
        cells: [<strong className="text-ink">{personName(data.students.find(s => s.id === r.student)) || 'Unknown student'}</strong>,
          `${r.score} / ${exam.total}`, scorePct(r.score, exam.total), min == null ? '—' : <StatusBadge value={r.score * max} min={min} />,
          <Button kind="ghost" onClick={() => { window.location.hash += `-${r.student}` }}>View answers</Button>],
      }))} /></div></div>
    </div>
  </>
}
