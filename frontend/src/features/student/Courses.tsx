import { Icon } from '../../components/icons'
import { control, card, Button, Badge, Empty } from '../../components/ui'
import { colorSets, Title, SectionHead, CourseMark } from '../../components/layout'
import { type Props, instructorFor } from '../shared/academics'
import { type Course, type Data } from '../../types'
import { useState } from 'react'
import { StatusBadge } from './StatusBadge'

export function StudentCourses({ data, student, selected, openCourse }: Props & { selected: string; openCourse: (id: string) => void }) {
  const [search, setSearch] = useState('')
  const enrolled = data.enrollments.filter(e => e.student === student)
  const details = data.courses.find(c => c.id === selected && enrolled.some(e => e.course === c.id))
  if (details) return <CourseDetail data={data} course={details} back={() => openCourse('')} />
  const visible = data.courses.filter(c => enrolled.some(e => e.course === c.id) && `${c.name} ${c.code} ${instructorFor(data, c.id)}`.toLowerCase().includes(search.toLowerCase().trim()))
  return <><Title title="Grades" sub="Browse your enrollments." /><input className={`${control} mb-4 max-w-sm`} aria-label="Search courses" placeholder="Search courses…" value={search} onChange={e => setSearch(e.target.value)} />
    {visible.length ? <div className="grid gap-4 md:grid-cols-2">{visible.map((c, i) => <div key={c.id} className={`${card} grid gap-4 p-5`}><CourseMark name={c.name} code={c.code} index={i} /><p className="text-muted">{c.description}</p><div className="flex flex-wrap items-center justify-between gap-2 text-muted"><span>{instructorFor(data, c.id)}</span><span className="flex gap-2">
      <Badge tone="green">{enrolled.find(n => n.course === c.id)?.grade || 'Not graded'}</Badge>
      {enrolled.find(n => n.course === c.id)?.grade && <StatusBadge value={Number(enrolled.find(n => n.course === c.id)!.grade)} min={c.minDegree} />}
    </span></div></div>)}</div> : <div className={card}><Empty text="No courses to show." /></div>}
  </>
}

export function CourseDetail({ data, course, back }: { data: Data; course: Course; back: () => void }) {
  const topics = data.topics.filter(t => t.course === course.id)
  return <><Button kind="ghost" className="mb-3 px-0" onClick={back}><Icon name="back" size={17} /> Back to courses</Button><Title title={course.name} sub={instructorFor(data, course.id)} /><p className="mb-5 text-muted">{course.description}</p><div className={card}><SectionHead title="Course Topics" />{topics.length ? <ol className="divide-y divide-line border-t border-line">{topics.map((t, i) => <li key={t.id} className="flex items-start gap-4 p-5"><span className={`flex size-9 shrink-0 items-center justify-center rounded-lg font-bold ${colorSets[i % colorSets.length]}`}>{i + 1}</span><div><h3 className="font-semibold text-ink">{t.name}</h3></div></li>)}</ol> : <Empty text="No topics have been added yet." />}</div></>
}
