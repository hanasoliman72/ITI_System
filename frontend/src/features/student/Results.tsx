import { control, card, Badge, Table } from '../../components/ui'
import { Title } from '../../components/layout'
import { type Props, studentResults, courseName, scorePct } from '../shared/academics'
import { useState } from 'react'
import { StatusBadge } from './StatusBadge'

export function ResultTable({ data, student, limit, query = '' }: Props & { limit?: number; query?: string }) {
  const rows = studentResults(data, student).flatMap(r => {
    const e = data.exams.find(e => e.id === r.exam)
    if (!e || !`${e.name} ${courseName(data, e.course)}`.toLowerCase().includes(query.trim().toLowerCase())) return []
    const c = data.courses.find(c => c.id === e.course)
    return [{
      id: r.id, cells: [<strong className="text-ink">{e.name}</strong>, courseName(data, e.course), r.score, e.total, scorePct(r.score, e.total),
      c?.maxDegree && c.minDegree != null ? <StatusBadge value={r.score * c.maxDegree} min={c.minDegree * e.total} /> : '—']
    }]
  })
  return <Table headers={['Exam', 'Course', 'Obtained mark', 'Total mark', 'Percentage', 'Status']} rows={limit ? rows.slice(0, limit) : rows} empty="No results to show yet." />
}

export function StudentResults(props: Props) {
  const [query, setQuery] = useState('')
  return <><Title title="My Results" sub="Review submitted exams and your academic performance." /><div className={card}><div className="p-4"><input className={`${control} max-w-sm`} placeholder="Search results…" aria-label="Search results" value={query} onChange={e => setQuery(e.target.value)} /></div><ResultTable {...props} query={query} /></div></>
}
