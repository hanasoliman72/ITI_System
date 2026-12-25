import { useEffect, useState } from 'react'
import { control, card, Button, Table } from '../../components/ui'
import { Title } from '../../components/layout'
import { type Props, courseName, isOpen } from '../shared/academics'
import { type Exam } from '../../types'

export function StudentExams({ data, student, start }: Props & { start: (exam: Exam) => void }) {
  const [query, setQuery] = useState('')
  const [, setTick] = useState(0)
  useEffect(() => { const timer = window.setInterval(() => setTick(t => t + 1), 15_000); return () => window.clearInterval(timer) }, [])
  const rows = data.exams.filter(e => isOpen(e) && !data.results.some(r => r.student === student && r.exam === e.id)
    && `${e.name} ${courseName(data, e.course)}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <><Title title="Available Exams" sub="Exams you can take right now." /><div className={card}>
    <div className="p-4"><input className={`${control} sm:max-w-xs`} aria-label="Search exams" placeholder="Search exams…" value={query} onChange={e => setQuery(e.target.value)} /></div>
    <div className="overflow-x-auto"><Table empty="No exams are open right now." headers={['Exam', 'Course', 'Closes at', 'Duration', 'Total mark', 'Action']} rows={rows.map(e => ({ id: e.id, cells: [<strong className="text-ink">{e.name}</strong>, courseName(data, e.course), new Date(new Date(e.start!).getTime() + e.duration * 60_000).toLocaleString(), `${e.duration} min`, e.total, <Button kind="primary" onClick={() => start(e)}>Start exam</Button>] }))} /></div>
  </div></>
}
