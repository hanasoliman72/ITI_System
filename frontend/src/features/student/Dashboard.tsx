import { examEnd, isOpen } from '../shared/academics'
import { Icon } from '../../components/icons'
import { card, Button, Badge, Empty, Table } from '../../components/ui'
import { CampusArt } from '../../components/brand'
import { Stats, SectionHead, CourseMark } from '../../components/layout'
import { ResultTable } from './Results'
import { type Props, studentResults, instructorFor, courseName, scorePct } from '../shared/academics'
import { dateOffset, displayDate } from '../../types'
import { StatusBadge } from './StatusBadge'

export function StudentDashboard({ data, student, firstName, go, openCourse }: Props & { firstName: string; go: (page: string) => void; openCourse: (id: string) => void }) {
  const enrolled = data.enrollments.filter(n => n.student === student)
  const latest = [...enrolled].sort((a, b) => Number(b.course) - Number(a.course)).slice(0, 3)
  const results = studentResults(data, student)
  const upcoming = data.exams.filter(e => enrolled.some(n => n.course === e.course) && !results.some(r => r.exam === e.id) && examEnd(e) > Date.now()).sort((a, b) => a.date.localeCompare(b.date))
  const earned = results.reduce((sum, r) => sum + r.score, 0)
  const possible = results.reduce((sum, r) => sum + (data.exams.find(e => e.id === r.exam)?.total ?? 0), 0)
  const items = [
    { title: 'Enrolled Courses', value: enrolled.length, icon: 'book', note: 'Currently enrolled' },
    // { title: 'Upcoming Exams', value: upcoming.length, icon: 'calendar', note: 'Scheduled or open' },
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
    <div className="grid gap-5">
      <div className={`${card} min-w-0`}>
        <SectionHead title="My Courses" sub="Your current course enrollments" action="View all courses" onClick={() => go('My Courses')} />
        <Table headers={['Course', 'Instructor', 'Grade', 'Status']} rows={latest.map((n, i) => ({ id: n.id, cells: [<CourseMark name={courseName(data, n.course)} code={data.courses.find(c => c.id === n.course)?.code ?? ''} index={i} />, <span className="text-muted">{instructorFor(data, n.course)}</span>, n.grade ? <Badge tone="green">{n.grade}</Badge> : '—', n.grade ? <StatusBadge value={Number(n.grade)} min={data.courses.find(c => c.id === n.course)?.minDegree} /> : '—'] }))} empty="You are not enrolled in any courses yet." />
      </div>
      {/* <div className={`${card} min-w-0`}>
        <SectionHead title="Upcoming Exams" sub="Plan ahead for your next assessments" action="View all" onClick={() => go('Available Exams')} />
        {upcoming.length ? <div className="divide-y divide-line border-t border-line px-5">{upcoming.slice(0, 3).map(e => <div key={e.id} className="flex items-center gap-3 py-4"><div className="grid size-11 shrink-0 content-center rounded-lg bg-[#fbecef] text-center text-[#a32a36]"><span className="text-xs font-bold uppercase leading-3">{displayDate(e.date, { month: 'short' })}</span><span className="text-lg leading-5 font-extrabold">{displayDate(e.date, { day: 'numeric' })}</span></div><div className="min-w-0 grow"><p className="font-semibold text-ink">{e.name}</p><p className="mt-1 flex items-center gap-1 text-muted"><Icon name="clock" size={14} /> {e.duration} min</p></div><Badge tone={isOpen(e) ? 'green' : 'orange'}>{isOpen(e) ? 'Open now' : 'Scheduled'}</Badge></div>)}</div> : <Empty text="No upcoming exams." />}
      </div> */}
    </div>
    <div className={card}><SectionHead title="Latest Results" sub="Marks from your most recent assessments" action="View all results" onClick={() => go('My Results')} /><ResultTable data={data} student={student} limit={3} /></div>
  </div>
}
