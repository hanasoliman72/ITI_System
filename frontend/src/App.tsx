import { useEffect, useRef, useState } from 'react'
import { type Data, type Exam, type ProfileValues, type Role, admin, dateOffset, displayDate, migratePerson, personName, seed, uid } from './academic'
import { type Account, type AuthPage, Auth, ChangePassword, Profile, demoPassword, demoRoles } from './Accounts'
import { Avatar, Badge, Button, CampusArt, Empty, Icon, Logo, Modal, Table, card } from './Interface'
import { api, emptyData, load, sync } from './api'
import { Management } from './Management'
import { ExamInsights } from './ExamInsights'
import { saveDemoPassword, verifyDemoPassword } from './demo-credentials'
import { CourseDetail, CourseMark, ExamRoom, SectionHead, Stats, StudentCourses, StudentDashboard, StudentExams, StudentResults, Title } from './Student'

const nav: Record<Role, [string, string][]> = {
  Student: [['Dashboard', 'dashboard'], ['My Courses', 'book'], ['Available Exams', 'file'], ['My Results', 'chart']],
  Instructor: [['Dashboard', 'dashboard'], ['My Courses', 'book'], ['Topics', 'layers'], ['Question Bank', 'question'], ['Exams', 'file'], ['Student Grades', 'chart']],
  Admin: [['Dashboard', 'dashboard'], ['Students', 'users'], ['Instructors', 'user'], ['Departments & Branches', 'building'], ['Courses', 'book'], ['Instructor Assignments', 'link'], ['Student Enrollment', 'check'], ['Exam Insights', 'chart']],
}
const descriptions: Record<string, string> = {
  Students: 'Maintain student records and filter by department or branch.',
  Instructors: 'Manage the instructors in your academic workspace.',
  Courses: 'Manage the course catalog and associated topics.',
  Topics: 'Create and organize the learning topics for your courses.',
  'Question Bank': 'Build a reusable library of multiple-choice and true/false questions.',
  Exams: 'Build and publish assessments for students in your assigned courses.',
  'Student Grades': 'Enter or update academic grades for enrolled students.',
  'Instructor Assignments': 'Assign instructors to courses in matching departments and branches.',
  'Student Enrollment': 'Enroll students in courses in their department and branch.',
}
const management = {
  Students: 'students', Instructors: 'instructors', Courses: 'courses', Topics: 'topics', 'Question Bank': 'questions', Exams: 'exams',
  'Student Grades': 'enrollments', 'Instructor Assignments': 'assignments', 'Student Enrollment': 'enrollments',
} as const
const keyFor = (page: string) => page.toLowerCase().replace(' & ', '-').replaceAll(' ', '-')
const allowed = (role: Role) => [...nav[role].map(([label]) => label), 'My Profile', 'Change Password', ...(role === 'Admin' ? ['Topics'] : [])]
const readRoute = (role: Role) => {
  const [, slug, id] = window.location.hash.split('/')
  const page = allowed(role).find(p => keyFor(p) === slug) ?? 'Dashboard'
  return { page, id: id ?? '' }
}
const setHash = (page: string, id = '', replace = false) => {
  const target = `#/${keyFor(page)}${id ? `/${id}` : ''}`
  if (window.location.hash !== target) window.history[replace ? 'replaceState' : 'pushState'](null, '', target)
}
const savedSession = () => {
  try { return JSON.parse(sessionStorage.getItem('iti-session') ?? 'null') } catch { return null }
}
const initialTheme = () => {
  try { return localStorage.getItem('iti-theme') === 'dark' } catch { return false }
}

export default function App() {
  const [data, setData] = useState<Data>(emptyData)
  const [account, setAccount] = useState<(Account & { me?: Data['students'][number] }) | null>(savedSession)
  const [adminProfile, setAdminProfile] = useState(admin)
  const [dark, setDark] = useState(initialTheme)
  const [authPage, setAuthPage] = useState<AuthPage>('Login')
  const [route, setRoute] = useState(() => readRoute(savedSession()?.role ?? 'Student'))
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [popover, setPopover] = useState<'roles' | null>(null)
  const [exam, setExam] = useState<Exam | null>(null)
  const [start, setStart] = useState<Exam | null>(null)
  const [org, setOrg] = useState<'departments' | 'branches' | 'pairs'>('departments')
  const currentPassword = useRef('')
  const mobileToggle = useRef<HTMLButtonElement>(null)
  const mobileNav = useRef<HTMLDialogElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const role = account?.role ?? 'Student'
  const { page, id } = route
  const accounts = [...data.students.map(p => ({ ...p, role: 'Student' as const })), ...data.instructors.map(p => ({ ...p, role: 'Instructor' as const })), { ...adminProfile, role: 'Admin' as const }]
  const person = accounts.find(p => p.id === account?.id && p.role === account?.role) ?? (account?.me ? { ...account.me, role: account.role } : undefined)
  const reload = () => load(account!.role).then(setData).catch(e => window.alert(e.message))
  useEffect(() => { if (account) reload() }, [account?.id, account?.role])
  useEffect(() => { document.title = `${exam ? exam.name : account && person ? page : authPage} | ITI System` }, [account, authPage, exam, page, person])
  useEffect(() => { try { sessionStorage.setItem('iti-session', JSON.stringify(account)) } catch { /* optional */ } }, [account])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('iti-theme', dark ? 'dark' : 'light') } catch { /* optional storage */ }
  }, [dark])
  useEffect(() => {
    const onRoute = () => { setRoute(readRoute(role)); setPopover(null); setDrawer(false) }
    window.addEventListener('popstate', onRoute); window.addEventListener('hashchange', onRoute)
    return () => { window.removeEventListener('popstate', onRoute); window.removeEventListener('hashchange', onRoute) }
  }, [role])
  useEffect(() => {
    if (!popover) return
    const close = (e: PointerEvent) => { if (!pop.current?.contains(e.target as Node)) setPopover(null) }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { pop.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus(); setPopover(null) } }
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape) }
  }, [popover])
  useEffect(() => {
    if (!drawer) return
    const dialog = mobileNav.current
    dialog?.showModal()
    const desktop = window.matchMedia('(min-width: 1024px)')
    const close = () => { if (desktop.matches) setDrawer(false) }
    desktop.addEventListener('change', close)
    return () => { desktop.removeEventListener('change', close); dialog?.close(); mobileToggle.current?.focus() }
  }, [drawer])

  function go(next: string, selected = '') {
    setRoute({ page: next, id: selected }); setHash(next, selected); setDrawer(false); setPopover(null)
    window.scrollTo({ top: 0 })
  }
  function signIn(a: Account) {
    setAccount(a); setRoute({ page: 'Dashboard', id: '' }); setHash('Dashboard', '', true); setDrawer(false); setPopover(null); window.scrollTo({ top: 0 })
  }
  function logout() { api('auth/logout', 'POST').catch(() => {}); setData(emptyData); setAccount(null); setAuthPage('Login'); setPopover(null); setDrawer(false); setHash('Login', '', true) }
  const verifyPassword = (user: string, value: string) => verifyDemoPassword(user, value, user === admin.id || [...seed.students, ...seed.instructors].some(p => p.id === user) ? demoPassword : undefined)
  function saveProfile(values: ProfileValues) {
    if (!person) return
    if (role === 'Admin') return 'The admin account is set in appsettings.json.'
    api('me', 'PUT', values).then(reload).catch(e => window.alert(e.message))
    if (accounts.some(a => a.id !== person.id && a.email.toLowerCase() === values.email)) return 'That email address is already in use.'
  }
  const themeToggle = <Button kind="ghost" className="w-11 px-0" aria-label="Dark mode" aria-pressed={dark} title={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDark(current => !current)}>
    {dark ? <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg> : <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M20.8 15.1A9 9 0 0 1 8.9 3.2 9 9 0 1 0 20.8 15.1Z"/></svg>}
  </Button>
  if (!account || !person) return <><div className="absolute top-3 right-3 z-10">{themeToggle}</div><Auth page={authPage} setPage={setAuthPage} accounts={accounts} verifyPassword={verifyPassword} setPassword={saveDemoPassword} signIn={signIn} /></>
  if (exam) return <ExamRoom exam={exam} onSubmit={score => {
    setData(previous => previous.results.some(r => r.exam === exam.id && r.student === person.id) ? previous : { ...previous, results: [...previous.results, { id: uid(), student: person.id, exam: exam.id, score }] })
    setExam(null); go('My Results')
  }} />

  const assigned = data.assignments.filter(a => a.instructor === person.id).map(a => a.course)
  const scope = role === 'Admin' ? data.courses.map(c => c.id) : assigned
  const adminDashboard = [
    { title: 'Total Students', value: data.students.length, icon: 'users', note: 'Student profiles' },
    { title: 'Total Instructors', value: data.instructors.length, icon: 'user', note: 'Teaching staff' },
    { title: 'Total Courses', value: data.courses.length, icon: 'book', note: 'Courses in catalog' },
    { title: 'Total Departments', value: data.departments.length, icon: 'layers', note: 'Academic departments' },
    { title: 'Total Branches', value: data.branches.length, icon: 'building', note: 'Campus locations' },
    { title: 'Total Exams', value: data.exams.length, icon: 'file', note: 'Published assessments' },
  ]
  const instructorDashboard = [
    { title: 'Assigned Courses', value: assigned.length, icon: 'book', note: 'Courses you teach' },
    { title: 'Total Students', value: new Set(data.enrollments.filter(n => assigned.includes(n.course)).map(n => n.student)).size, icon: 'users', note: 'Unique enrolled students' },
    { title: 'Course Topics', value: data.topics.filter(t => assigned.includes(t.course)).length, icon: 'layers', note: 'Learning topics' },
    { title: 'Total Exams', value: data.exams.filter(e => assigned.includes(e.course)).length, icon: 'file', note: 'Published assessments' },
  ]
  const courseTable = (ids: string[], click: (id: string) => void, action: string) => <div className="overflow-x-auto"><Table headers={['Course', 'Department', 'Branch', 'Students', 'Action']} rows={data.courses.filter(c => ids.includes(c.id)).map((c, i) => ({ id: c.id, cells: [<CourseMark name={c.name} code={c.code} index={i} />, data.departments.find(d => d.id === c.dept)?.name, data.branches.find(b => b.id === c.branch)?.name, data.enrollments.filter(n => n.course === c.id).length, <Button kind="ghost" onClick={() => click(c.id)}>{action}<Icon name="right" size={15} /></Button>] }))} empty="No courses to show." /></div>
  const props = { data, role, scope, change: (next: Data) => { setData(next); sync(data, next).catch(e => window.alert(e.message)).finally(reload) }, adminEmail: adminProfile.email }
  let content
  if (page === 'Dashboard') content = role === 'Student'
    ? <StudentDashboard data={data} student={person.id} firstName={person.firstName} go={go} openCourse={course => go('My Courses', course)} />
    : <div className="grid gap-5"><div className="relative isolate overflow-hidden rounded-[15px] border border-[#f0d5d7] bg-[linear-gradient(110deg,#fff5f4,#fbe8ea)] p-6 sm:p-8"><div className="absolute inset-y-0 right-1 -z-10 hidden w-[42%] sm:block"><CampusArt /></div><Badge tone="rose">{role.toUpperCase()} PORTAL</Badge><h1 className="mt-3 text-[30px] font-extrabold wrap-anywhere tracking-tight text-ink sm:text-[36px]">Welcome back, {person.firstName}!</h1><p className="mt-2 mb-4 max-w-md text-muted">Manage your academic workspace and keep track of activity across {role === 'Admin' ? 'the institute' : 'your courses'}.</p><Button kind="primary" onClick={() => go(role === 'Admin' ? 'Courses' : 'My Courses')}>Explore {role === 'Admin' ? 'the course catalog' : 'my courses'}<Icon name="arrow" size={17} /></Button></div><h2 className="text-[19px] font-bold text-ink">Academic Overview</h2><Stats items={role === 'Admin' ? adminDashboard : instructorDashboard} /><div className={card}><SectionHead title={role === 'Admin' ? 'Course Overview' : 'My Courses'} sub="Course locations and enrollment counts" />{courseTable(scope, course => go('Topics', course), 'Topics')}</div></div>
  else if (page === 'My Profile') content = <Profile key={person.id} person={person} role={role} data={data} onSave={saveProfile} onPassword={() => go('Change Password')} />
  else if (page === 'Change Password') content = <ChangePassword verify={async p => { currentPassword.current = p; return true }} save={async p => { try { await api('me/password', 'PUT', { current: currentPassword.current, password: p }); window.alert('Password changed.'); go('My Profile') } catch (e) { window.alert(role === 'Admin' ? 'Change the admin password in appsettings.json.' : (e as Error).message) } }} back={() => go('My Profile')} />
  else if (page === 'Exam Insights' && role === 'Admin') content = <ExamInsights data={data} />
  else if (page === 'My Courses' && role === 'Student') content = <StudentCourses data={data} student={person.id} selected={id} openCourse={course => go('My Courses', course)} />
  else if (page === 'My Courses') {
    const course = data.courses.find(c => c.id === id && assigned.includes(c.id))
    content = course ? <CourseDetail data={data} course={course} back={() => go('My Courses')} /> : <><Title title="My Courses" sub="Review the courses assigned to you and their enrollments." /><div className={card}>{courseTable(assigned, c => go('My Courses', c), 'View course')}</div></>
  }
  else if (page === 'Available Exams') content = <StudentExams data={data} student={person.id} start={setStart} />
  else if (page === 'My Results') content = <StudentResults data={data} student={person.id} />
  else if (page === 'Departments & Branches') content = <><Title title={page} sub="Manage academic departments, campus branches, and valid combinations." /><nav aria-label="Organization sections" className="mb-4 flex flex-wrap gap-2">{([['departments', 'Departments'], ['branches', 'Branches'], ['pairs', 'Department–Branch combinations']] as const).map(([value, title]) => <Button key={value} kind={org === value ? 'primary' : 'secondary'} aria-pressed={org === value} onClick={() => setOrg(value)}>{title}</Button>)}</nav><Management key={org} kind={org} {...props} /></>
  else if (page in management) content = <>{role === 'Admin' && page === 'Topics' && <Button kind="ghost" className="mb-3 px-0" onClick={() => go('Courses')}><Icon name="back" size={17} /> Back to courses</Button>}<Title title={page} sub={descriptions[page]} /><Management key={`${page}-${id}`} kind={management[page as keyof typeof management]} {...props} grades={page === 'Student Grades'} courseFilter={id} onTopics={course => go('Topics', course)} /></>
  else content = <div className={card}><Empty text="This page is not available in your portal." /><div className="p-4"><Button onClick={() => go('Dashboard')}>Back to dashboard</Button></div></div>
  const sidebar = (mini: boolean, mobile: boolean) => {
    const links = (items: [string, string][]) => items.map(([label, icon]) => {
      const active = label === page || (label === 'My Profile' && page === 'Change Password') || (label === 'Courses' && page === 'Topics' && role === 'Admin')
      return <button type="button" key={label} title={mini ? label : undefined} aria-label={label} aria-current={active ? 'page' : undefined} onClick={() => label === 'Logout' ? logout() : go(label)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg text-left font-medium ${mini ? 'justify-center px-0' : 'px-3'} ${active ? 'bg-[#fae9ea] font-semibold text-[#a72530]' : 'text-muted hover:bg-canvas hover:text-ink'}`}><Icon name={icon} size={19} />{!mini && label}</button>
    })
    return <>
      <div className={`flex min-h-[74px] shrink-0 items-center gap-2 border-b border-line ${mini ? 'justify-center px-2' : 'justify-between px-5'}`}><Logo mini={mini} />{mobile && <Button kind="ghost" onClick={() => setDrawer(false)} aria-label="Close navigation" className="px-2"><Icon name="close" size={19} /></Button>}</div>
      <nav aria-label={`${role} navigation`} className={`grow space-y-6 overflow-auto py-5 ${mini ? 'px-2.5' : 'px-4'}`}>
        <div className="grid gap-1">{!mini && <p className="mb-1 px-3 text-xs font-bold tracking-[.11em] text-muted">WORKSPACE</p>}{links(nav[role])}</div>
        <div className="grid gap-1">{!mini && <p className="mb-1 px-3 text-xs font-bold tracking-[.11em] text-muted">ACCOUNT</p>}{links([['My Profile', 'user'], ['Logout', 'logout']])}</div>
      </nav>
      <div className={`shrink-0 border-t border-line p-3.5 ${mini ? 'px-2' : ''}`}><div className={`flex items-center gap-2.5 rounded-lg border border-line bg-[#f8fafc] ${mini ? 'justify-center p-2' : 'px-3 py-2.5'}`}><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-ink"><Icon name="building" size={17} /></span>{!mini && <div><p className="font-semibold text-ink">ITI Academic Workspace</p><p className="text-muted">Demo environment</p></div>}</div></div>
    </>
  }
  return <div className="min-h-dvh lg:flex">
    <aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-white lg:flex ${collapsed ? 'w-[76px]' : 'w-[246px]'}`}>{sidebar(collapsed, false)}</aside>
    {drawer && <dialog ref={mobileNav} aria-label="Navigation" onCancel={e => { e.preventDefault(); setDrawer(false) }} className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(18rem,90vw)] max-w-none bg-white p-0 backdrop:bg-[#172b4d70]"><div className="flex h-full flex-col">{sidebar(false, true)}</div></dialog>}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex min-h-[65px] items-center justify-between gap-2 border-b border-line bg-white px-3 sm:px-6 lg:min-h-[74px] lg:px-7">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <Button ref={mobileToggle} kind="ghost" aria-label="Open navigation" aria-expanded={drawer} className="w-11 px-0 lg:hidden" onClick={() => setDrawer(true)}><Icon name="menu" size={20} /></Button>
          <Button kind="ghost" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-pressed={collapsed} className="hidden w-11 px-0 lg:inline-flex" onClick={() => setCollapsed(!collapsed)}><Icon name="panel" size={19} /></Button>
          <span className="hidden h-5 border-l border-line sm:block" />
          <span className="min-w-0 font-bold text-ink" aria-current="page">{page}</span>
        </div>
        <div ref={pop} className="flex shrink-0 items-center gap-0.5 sm:gap-3">
          <div className="hidden items-center gap-2 text-muted xl:flex"><Icon name="calendar" size={17} />{displayDate(dateOffset(0), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
          {themeToggle}
          <span className="hidden h-8 border-l border-line sm:block" />
          <div className="relative">
            <Button kind="ghost" aria-label="User menu and switch role" aria-expanded={popover === 'roles'} onClick={() => setPopover(popover === 'roles' ? null : 'roles')} className="gap-2 px-1.5"><Avatar name={personName(person)} /><span className="hidden max-w-40 text-left sm:block"><span className="block truncate font-semibold text-ink" title={personName(person)}>{personName(person)}</span><span className="block font-normal text-muted">{role}</span></span><Icon name="down" size={15} /></Button>
            {popover === 'roles' && <div className={`${card} absolute top-full right-0 z-30 mt-2 w-56 p-2 shadow-lg`}><Button kind="ghost" className="w-full justify-start" onClick={() => go('My Profile')}><Icon name="user" size={17} /> My Profile</Button><Button kind="ghost" className="w-full justify-start" onClick={() => go('Change Password')}><Icon name="edit" size={17} /> Change Password</Button><div className="my-1 border-t border-line" /><Button kind="ghost" className="w-full justify-start" onClick={logout}><Icon name="logout" size={17} /> Logout</Button></div>}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1570px] px-4 py-5 sm:px-6 sm:py-6 lg:px-7">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-muted"><span>Workspace</span><Icon name="right" size={13} /><span className="font-semibold text-ink">{page}</span></div>
        {content}
      </main>
    </div>
    {start && <Modal title="Start exam?" onClose={() => setStart(null)}><p><strong>{start.name}</strong> has {start.questions.length} questions, is worth {start.total} marks, and lasts {start.duration} minutes. The timer starts immediately and your answers are submitted automatically when time runs out.</p><div className="mt-5 flex justify-end gap-2"><Button onClick={() => setStart(null)}>Cancel</Button><Button kind="primary" onClick={() => { setExam(start); setStart(null); window.scrollTo(0, 0) }}>Begin exam</Button></div></Modal>}
  </div>
}
