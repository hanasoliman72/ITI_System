import { control, card, Button, Badge, Select, Modal, Table } from '../../components/ui'
import { Title, Stats, SectionHead } from '../../components/layout'
import { courseName, scorePct } from '../shared/academics'
import { personName, type Data, dateOffset, displayDate } from '../../types'
import { useState } from 'react'

export function ExamInsights({ data }: { data: Data }) {
  const [query, setQuery] = useState('')
  const [course, setCourse] = useState('')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState('')
  const today = dateOffset(0)
  const exams = data.exams.map(exam => {
    const submissions = data.results.filter(result => result.exam === exam.id)
    const average = submissions.length ? submissions.reduce((sum, result) => sum + result.score / exam.total, 0) / submissions.length : null
    return { ...exam, submissions, average, status: exam.date === today ? 'Open today' : exam.date > today ? 'Scheduled' : 'Closed' }
  }).filter(exam => (!course || exam.course === course) && (!status || exam.status === status) && `${exam.name} ${courseName(data, exam.course)}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b.date.localeCompare(a.date))
  const results = exams.flatMap(exam => exam.submissions.map(result => result.score / exam.total))
  const current = exams.find(exam => exam.id === selected)
  const items = [
    { title: 'Published exams', value: exams.length, icon: 'file', note: 'Exams in this view' },
    { title: 'Scheduled exams', value: exams.filter(exam => exam.status === 'Scheduled').length, icon: 'calendar', note: 'Future exam dates' },
    { title: 'Submissions', value: results.length, icon: 'check', note: 'Submitted attempts' },
    { title: 'Average score', value: results.length ? scorePct(results.reduce((sum, value) => sum + value, 0), results.length) : '—', icon: 'trend', note: 'Across submitted attempts' },
  ]
  return <><Title title="Exam Insights" sub="Track published exams, submissions, and student performance across courses." />
    <div className="grid gap-5">
      <Stats items={items} />
      <div className={card}><SectionHead title="Exam performance" sub="Filter exams or open their individual results." />
        <div className="flex flex-wrap gap-2 px-5 pb-4">
          <input aria-label="Search exams" placeholder="Search exams…" className={`${control} sm:w-56`} value={query} onChange={e => setQuery(e.target.value)} />
          <div className="min-w-0 flex-1 sm:flex-none"><Select aria-label="Filter by course" placeholder="All courses" items={data.courses.map(c => ({ value: c.id, label: c.name }))} value={course} onChange={e => setCourse(e.target.value)} /></div>
          <div className="min-w-0 flex-1 sm:flex-none"><Select aria-label="Filter by status" placeholder="All statuses" items={['Open today', 'Scheduled', 'Closed'].map(value => ({ value, label: value }))} value={status} onChange={e => setStatus(e.target.value)} /></div>
        </div>
        <div className="overflow-x-auto"><Table headers={['Exam / Course', 'Date', 'Status', 'Submissions', 'Average', 'Results']} rows={exams.map(exam => ({
          id: exam.id, cells: [
            <div><strong className="block text-ink">{exam.name}</strong><span className="text-muted">{courseName(data, exam.course)}</span></div>,
            displayDate(exam.date), <Badge tone={exam.status === 'Open today' ? 'green' : exam.status === 'Scheduled' ? 'orange' : 'slate'}>{exam.status}</Badge>,
            exam.submissions.length, exam.average === null ? '—' : scorePct(exam.average, 1),
            <Button kind="ghost" aria-label={`View results for ${exam.name}`} onClick={() => setSelected(exam.id)}>View results</Button>,
          ],
        }))} /></div>
      </div>
    </div>
    {current && <Modal title={current.name} onClose={() => setSelected('')}>
      <p className="mb-4 text-muted">{courseName(data, current.course)} · {current.total} total marks · {current.duration} minutes</p>
      <Table headers={['Student', 'Mark', 'Percentage']} empty="No submissions for this exam yet." rows={[...current.submissions].sort((a, b) => b.score - a.score).map(result => ({
        id: result.id, cells: [personName(data.students.find(person => person.id === result.student)) || 'Unknown student', `${result.score} / ${current.total}`, scorePct(result.score, current.total)],
      }))} />
    </Modal>}
  </>
}
