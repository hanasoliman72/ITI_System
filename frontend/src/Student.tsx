import { useEffect, useRef, useState } from 'react'
import { type Course, type Data, type Exam, dateOffset, displayDate, personName } from './academic'
import { Badge, Button, CampusArt, Empty, Icon, Modal, Table, card, control } from './Interface'
import { Select } from './Management'

export const colorSets = [
  'bg-[#edf2ff] text-[#3553a3]', 'bg-[#fff2e3] text-[#92500e]', 'bg-[#e8f6ef] text-[#146047]', 'bg-[#f2edfc] text-[#64449a]',
]
export function Title({ title, sub }: { title: string; sub: string }) {
  return <div className="mb-5"><h1 className="text-[28px] leading-tight font-extrabold tracking-[-.035em] text-ink sm:text-[32px]">{title}</h1><p className="mt-1.5 text-muted">{sub}</p></div>
}
export function Stats({ items }: { items: { title: string; value: string | number; icon: string; note: string }[] }) {
  return <div className="grid grid-cols-1 gap-3 min-[450px]:grid-cols-2 xl:grid-cols-4 xl:gap-4">{items.map((v, i) => <div key={v.title} className={`${card} p-4 sm:p-[18px]`}><div className="flex items-center gap-3"><div className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] ${colorSets[i % colorSets.length]}`}><Icon name={v.icon} size={19} /></div><span className="font-medium text-muted">{v.title}</span></div><div className="mt-3 text-[29px] leading-none font-extrabold tracking-tight text-ink">{v.value}</div><p className="mt-2 text-muted">{v.note}</p></div>)}</div>
}
export function instructorFor(data: Data, id: string) {
  return data.assignments.filter(a => a.course === id).map(a => personName(data.instructors.find(i => i.id === a.instructor))).filter(Boolean).join(', ') || 'Not assigned'
}
export function courseName(data: Data, id: string) { return data.courses.find(c => c.id === id)?.name ?? 'Course unavailable' }
export const scorePct = (score: number, total: number) => `${Math.round(score / total * 100)}%`
export function SectionHead({ title, sub, action, onClick }: { title: string; sub?: string; action?: string; onClick?: () => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-3.5"><div><h2 className="text-[17px] font-bold tracking-tight text-ink">{title}</h2>{sub && <p className="mt-0.5 text-muted">{sub}</p>}</div>{action && <Button kind="ghost" onClick={onClick} className="px-0 text-brand hover:text-brand">{action}<Icon name="arrow" size={16} /></Button>}</div>
}
export function CourseMark({ index, name, code }: { index: number; name: string; code: string }) {
  return <div className="flex min-w-0 items-center gap-2.5 text-left"><span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${colorSets[index % colorSets.length]}`}><Icon name={['layers', 'book', 'file', 'building'][index % 4]} size={17} /></span><span className="min-w-0"><span className="block font-semibold text-ink">{name}</span><span className="mt-0.5 block text-muted">{code}</span></span></div>
}
type Props = { data: Data; student: string }
const studentResults = (data: Data, student: string) => data.results.filter(r => r.student === student).slice().reverse().sort((a, b) => (data.exams.find(e => e.id === b.exam)?.date ?? '').localeCompare(data.exams.find(e => e.id === a.exam)?.date ?? ''))
export function StudentDashboard({ data, student, firstName, go, openCourse }: Props & { firstName: string; go: (page: string) => void; openCourse: (id: string) => void }) {
  const enrolled = data.enrollments.filter(n => n.student === student)
  const results = studentResults(data, student)
  const upcoming = data.exams.filter(e => enrolled.some(n => n.course === e.course) && !results.some(r => r.exam === e.id) && e.date >= dateOffset(0)).sort((a, b) => a.date.localeCompare(b.date))
  const earned = results.reduce((sum, r) => sum + r.score, 0)
  const possible = results.reduce((sum, r) => sum + (data.exams.find(e => e.id === r.exam)?.total ?? 0), 0)
  const items = [
    { title: 'Enrolled Courses', value: enrolled.length, icon: 'book', note: 'Currently enrolled' },
    { title: 'Upcoming Exams', value: upcoming.length, icon: 'calendar', note: 'Scheduled or open' },
    { title: 'Completed Exams', value: results.length, icon: 'check', note: 'Successfully submitted' },
    { title: 'Academic Performance', value: possible ? scorePct(earned, possible) : '—', icon: 'trend', note: 'Overall exam average' },
  ]
  return <div className="grid gap-5">
    <div className="relative isolate overflow-hidden rounded-[15px] border border-[#f0d5d7] bg-[linear-gradient(105deg,#fff5f4_10%,#fbe8ea_100%)]">
      <div className="absolute top-0 right-1 bottom-0 -z-10 hidden w-[43%] min-w-[270px] sm:block"><CampusArt /></div>
      <div className="relative px-5 py-6 sm:px-7 sm:py-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#ecc6c9] bg-[#fff9f9] px-2.5 py-1 text-xs font-bold tracking-[.08em] text-[#9c2933]"><span className="size-1.5 rounded-full bg-brand" /> STUDENT PORTAL</span>
        <h1 className="mt-3 text-[29px] leading-tight font-extrabold wrap-anywhere tracking-[-.045em] text-ink sm:text-[36px]">Welcome back, {firstName}!</h1>
        <p className="mt-2 max-w-full leading-6 text-[#495a70] sm:max-w-[58%]">Here’s what’s happening with your courses, exams, and academic progress.</p>
        <Button kind="primary" className="mt-4" onClick={() => go('My Courses')}>Explore my courses <Icon name="arrow" size={17} /></Button>
      </div>
    </div>
    <div className="grid gap-3"><h2 className="text-[19px] font-bold tracking-tight text-ink">Academic Overview</h2><Stats items={items} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <div className={`${card} min-w-0`}>
        <SectionHead title="My Courses" sub="Your current course enrollments" action="View all courses" onClick={() => go('My Courses')} />
        <Table headers={['Course', 'Instructor', 'Grade', '']} rows={enrolled.map((n, i) => ({ id: n.id, cells: [<CourseMark name={courseName(data, n.course)} code={data.courses.find(c => c.id === n.course)?.code ?? ''} index={i} />, <span className="text-muted">{instructorFor(data, n.course)}</span>, n.grade ? <Badge tone="green">{n.grade}</Badge> : '—', <Button aria-label={`Open ${courseName(data, n.course)}`} kind="ghost" className="w-11 px-0" onClick={() => openCourse(n.course)}><Icon name="right" size={17} /></Button>] }))} empty="You are not enrolled in any courses yet." />
      </div>
      <div className={`${card} min-w-0`}>
        <SectionHead title="Upcoming Exams" sub="Plan ahead for your next assessments" action="View all" onClick={() => go('Available Exams')} />
        {upcoming.length ? <div className="divide-y divide-line border-t border-line px-5">{upcoming.slice(0, 3).map(e => <div key={e.id} className="flex items-center gap-3 py-4"><div className="grid size-11 shrink-0 content-center rounded-lg bg-[#fbecef] text-center text-[#a32a36]"><span className="text-xs font-bold uppercase leading-3">{displayDate(e.date, { month: 'short' })}</span><span className="text-lg leading-5 font-extrabold">{displayDate(e.date, { day: 'numeric' })}</span></div><div className="min-w-0 grow"><p className="font-semibold text-ink">{e.name}</p><p className="mt-1 flex items-center gap-1 text-muted"><Icon name="clock" size={14} /> {e.duration} min</p></div><Badge tone={e.date === dateOffset(0) ? 'green' : 'orange'}>{e.date === dateOffset(0) ? 'Open now' : 'Scheduled'}</Badge></div>)}</div> : <Empty text="No upcoming exams." />}
      </div>
    </div>
    <div className={card}><SectionHead title="Latest Results" sub="Marks from your most recent assessments" action="View all results" onClick={() => go('My Results')} /><ResultTable data={data} student={student} limit={3} /></div>
  </div>
}
export function StudentCourses({ data, student, selected, openCourse }: Props & { selected: string; openCourse: (id: string) => void }) {
  const [search, setSearch] = useState('')
  const enrolled = data.enrollments.filter(e => e.student === student)
  const details = data.courses.find(c => c.id === selected && enrolled.some(e => e.course === c.id))
  if (details) return <CourseDetail data={data} course={details} back={() => openCourse('')} />
  const visible = data.courses.filter(c => enrolled.some(e => e.course === c.id) && `${c.name} ${c.code} ${instructorFor(data, c.id)}`.toLowerCase().includes(search.toLowerCase().trim()))
  return <><Title title="My Courses" sub="Browse your enrollments and explore course topics." /><input className={`${control} mb-4 max-w-sm`} aria-label="Search courses" placeholder="Search courses…" value={search} onChange={e => setSearch(e.target.value)} />
    {visible.length ? <div className="grid gap-4 md:grid-cols-2">{visible.map((c, i) => <div key={c.id} className={`${card} grid gap-4 p-5`}><CourseMark name={c.name} code={c.code} index={i} /><p className="text-muted">{c.description}</p><div className="flex flex-wrap items-center justify-between gap-2 text-muted"><span>{instructorFor(data, c.id)}</span><Badge tone="green">{enrolled.find(n => n.course === c.id)?.grade || 'Not graded'}</Badge></div><Button onClick={() => openCourse(c.id)}>View course topics <Icon name="arrow" size={16} /></Button></div>)}</div> : <div className={card}><Empty text="No courses to show." /></div>}
  </>
}
export function CourseDetail({ data, course, back }: { data: Data; course: Course; back: () => void }) {
  const topics = data.topics.filter(t => t.course === course.id)
  return <><Button kind="ghost" className="mb-3 px-0" onClick={back}><Icon name="back" size={17} /> Back to courses</Button><Title title={course.name} sub={`${course.code} · ${instructorFor(data, course.id)}`} /><p className="mb-5 text-muted">{course.description}</p><div className={card}><SectionHead title="Course Topics" />{topics.length ? <ol className="divide-y divide-line border-t border-line">{topics.map((t, i) => <li key={t.id} className="flex items-start gap-4 p-5"><span className={`flex size-9 shrink-0 items-center justify-center rounded-lg font-bold ${colorSets[i % colorSets.length]}`}>{i + 1}</span><div><h3 className="font-semibold text-ink">{t.name}</h3><p className="mt-1 text-muted">{t.description}</p></div></li>)}</ol> : <Empty text="No topics have been added yet." />}</div></>
}
export function StudentExams({ data, student, start }: Props & { start: (exam: Exam) => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const today = dateOffset(0)
  const rows = data.exams.filter(e => data.enrollments.some(n => n.student === student && n.course === e.course)).map(e => ({ ...e, status: data.results.some(r => r.student === student && r.exam === e.id) ? 'Completed' : e.date === today ? 'Available' : e.date > today ? 'Scheduled' : 'Closed' })).sort((a, b) => a.date.localeCompare(b.date))
  return <><Title title="Available Exams" sub="Check your exam schedule and start an assessment when it opens." /><div className={card}><div className="flex flex-wrap gap-2 p-4"><input className={`${control} sm:max-w-xs`} aria-label="Search exams" placeholder="Search exams…" value={query} onChange={e => setQuery(e.target.value)} /><div className="w-full sm:w-44"><Select aria-label="Filter exams by status" items={['Available', 'Scheduled', 'Completed', 'Closed'].map(value => ({ value, label: value }))} placeholder="All statuses" value={filter} onChange={e => setFilter(e.target.value)} /></div></div><div className="overflow-x-auto"><Table headers={['Exam', 'Course', 'Date', 'Duration', 'Total mark', 'Status', 'Action']} rows={rows.filter(e => (!filter || e.status === filter) && `${e.name} ${courseName(data, e.course)}`.toLowerCase().includes(query.trim().toLowerCase())).map(e => ({ id: e.id, cells: [<strong className="text-ink">{e.name}</strong>, courseName(data, e.course), displayDate(e.date), `${e.duration} min`, e.total, <Badge tone={e.status === 'Available' || e.status === 'Completed' ? 'green' : e.status === 'Scheduled' ? 'orange' : 'slate'}>{e.status}</Badge>, e.status === 'Available' ? <Button kind="primary" className="whitespace-nowrap" onClick={() => start(e)}>Start exam</Button> : '—'] }))} /></div></div></>
}
export function ResultTable({ data, student, limit, query = '' }: Props & { limit?: number; query?: string }) {
  const rows = studentResults(data, student).flatMap(r => {
    const e = data.exams.find(e => e.id === r.exam)
    if (!e || !`${e.name} ${courseName(data, e.course)}`.toLowerCase().includes(query.trim().toLowerCase())) return []
    return [{ id: r.id, cells: [<strong className="text-ink">{e.name}</strong>, courseName(data, e.course), r.score, e.total, <Badge tone={r.score / e.total >= .6 ? 'green' : 'orange'}>{scorePct(r.score, e.total)}</Badge>] }]
  })
  return <Table headers={['Exam', 'Course', 'Obtained mark', 'Total mark', 'Percentage']} rows={limit ? rows.slice(0, limit) : rows} empty="No results to show yet." />
}
export function StudentResults(props: Props) {
  const [query, setQuery] = useState('')
  return <><Title title="My Results" sub="Review submitted exams and your academic performance." /><div className={card}><div className="p-4"><input className={`${control} max-w-sm`} placeholder="Search results…" aria-label="Search results" value={query} onChange={e => setQuery(e.target.value)} /></div><ResultTable {...props} query={query} /></div></>
}
export function ExamRoom({ exam, onSubmit }: { exam: Exam; onSubmit: (score: number) => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [confirm, setConfirm] = useState(false)
  const [deadline] = useState(() => Date.now() + exam.duration * 60_000)
  const [seconds, setSeconds] = useState(exam.duration * 60)
  const submitted = useRef(false)
  const latest = useRef(answers); latest.current = answers
  const submitRef = useRef(onSubmit); submitRef.current = onSubmit
  const submit = () => {
    if (submitted.current) return
    submitted.current = true
    const correct = exam.questions.filter(q => latest.current[q.id] === q.correct).length
    submitRef.current(Math.round(correct / exam.questions.length * exam.total * 100) / 100)
  }
  const submitLatest = useRef(submit); submitLatest.current = submit
  useEffect(() => {
    const timer = window.setInterval(() => { const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); setSeconds(left); if (!left) submitLatest.current() }, 250)
    const warn = (e: BeforeUnloadEvent) => { if (!submitted.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => { window.clearInterval(timer); window.removeEventListener('beforeunload', warn) }
  }, [deadline])
  const q = exam.questions[index]
  const answered = Object.keys(answers).length
  return <main className="mx-auto grid max-w-5xl gap-5 p-4 sm:p-8">
    <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-5`}><div><p className="mb-1 font-semibold text-brand">ITI SYSTEM · EXAM IN PROGRESS</p><h1 className="text-xl font-bold text-ink">{exam.name}</h1></div><div role="timer" aria-label="Time remaining" className="flex items-center gap-2 rounded-lg bg-[#fcecee] px-3 py-2 font-bold text-brand tabular-nums"><Icon name="clock" />{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</div></div>
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
      <div className={`${card} p-5`}><div className="mb-5 flex flex-wrap items-center justify-between gap-2"><Badge tone="blue">{q.type}</Badge><span className="font-semibold text-muted">Question {index + 1} of {exam.questions.length}</span></div>
        <fieldset key={q.id} className="grid gap-3"><legend className="mb-4 text-xl font-bold text-ink">{q.text}</legend>{q.options.map((o, i) => <label key={i} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border p-3 ${answers[q.id] === i ? 'border-brand bg-[#fff5f5]' : 'border-line hover:bg-canvas'}`}><input name={q.id} type="radio" checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} className="accent-brand" />{o}</label>)}</fieldset>
        <div className="mt-5 flex justify-between gap-2"><Button disabled={!index} onClick={() => setIndex(index - 1)}><Icon name="back" size={16} /> Previous</Button>{index < exam.questions.length - 1 ? <Button onClick={() => setIndex(index + 1)}>Next <Icon name="arrow" size={16} /></Button> : <Button kind="primary" onClick={() => setConfirm(true)}>Submit exam</Button>}</div>
      </div>
      <div className={`${card} self-start p-5`}><h2 className="font-bold text-ink">Question navigator</h2><p className="mt-1 text-muted">{answered} of {exam.questions.length} answered</p><progress className="my-3 w-full accent-brand" max={exam.questions.length} value={answered} aria-label="Questions answered" /><div className="mb-4 grid grid-cols-4 gap-2">{exam.questions.map((item, i) => <Button key={item.id} kind={index === i ? 'primary' : 'secondary'} aria-label={`Question ${i + 1}${answers[item.id] !== undefined ? ', answered' : ''}`} aria-current={index === i ? 'step' : undefined} className={`px-0 ${index !== i && answers[item.id] !== undefined ? 'border-[#8cbea6] text-[#176044]' : ''}`} onClick={() => setIndex(i)}>{i + 1}</Button>)}</div><Button kind="primary" className="w-full" onClick={() => setConfirm(true)}>Submit exam</Button></div>
    </div>
    {confirm && <Modal title="Submit this exam?" onClose={() => setConfirm(false)}><p className="mb-5">{answered === exam.questions.length ? 'All questions are answered.' : `${exam.questions.length - answered} question(s) are unanswered and will receive zero marks.`} You cannot change your answers after submitting.</p><div className="flex flex-wrap justify-end gap-2"><Button onClick={() => setConfirm(false)}>Keep working</Button><Button kind="primary" onClick={submit}>Confirm submission</Button></div></Modal>}
  </main>
}
