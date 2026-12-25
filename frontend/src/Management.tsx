import { useState, type FormEvent, type ReactNode } from 'react'
import { type Data, type Exam, type Question, type Role, dateOffset, displayDate, genders, personName, uid } from './academic'
import { Badge, Button, Empty, Field, Icon, Modal, Table, card, control } from './Interface'
import { removeDemoPassword, saveDemoPassword, validPassword } from './demo-credentials'

type Collection = Exclude<keyof Data, 'results'>
type Option = { value: string; label: string }
type Row = { id: string } & Record<string, unknown>
type FieldSpec = { key: string; label: string; type?: string; options?: Option[]; optional?: boolean; min?: string; step?: string; autoComplete?: string }
const options = (rows: { id: string; name: string }[]) => rows.map(r => ({ value: r.id, label: r.name }))
const get = (r: Row, key: string) => String(r[key] ?? '')
export const gradeOptions = ['A+', 'A', 'A−', 'B+', 'B', 'B−', 'C+', 'C', 'C−', 'D', 'F'].map(value => ({ value, label: value }))
const labels: Record<Collection, string> = { students: 'student', instructors: 'instructor', departments: 'department', branches: 'branch', pairs: 'department–branch combination', courses: 'course', topics: 'topic', questions: 'question', exams: 'exam', enrollments: 'enrollment', assignments: 'assignment' }
const nameFor = (d: Data, key: keyof Data, id: string) => key === 'students' || key === 'instructors'
  ? personName(d[key].find(person => person.id === id)) || undefined
  : (d[key] as Row[]).find(r => r.id === id)?.name as string | undefined
const sortByName = <T extends { name: string }>(items: T[]) => [...items].sort((a, b) => a.name.localeCompare(b.name))
const salaryFormat = new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' })
export function Select({ items, placeholder, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { items: Option[]; placeholder: string }) {
  return <select className={control} {...props}><option value="">{placeholder}</option>{items.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
}
function FormField({ spec, value, change }: { spec: FieldSpec; value: string; change: (s: string) => void }) {
  const shared = { value, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change(e.target.value), required: !spec.optional }
  return <Field label={spec.label}>{spec.options ? <Select items={spec.options} placeholder={spec.optional ? 'Not graded' : `Select ${spec.label.toLowerCase()}`} {...shared} /> : spec.type === 'textarea' ? <textarea className={control} rows={3} maxLength={800} {...shared} /> : <input className={`${control} min-w-0`} type={spec.type ?? 'text'} maxLength={spec.autoComplete ? 80 : 160} min={spec.min} step={spec.step} autoComplete={spec.autoComplete} {...shared} />}</Field>
}
const linked: Partial<Record<Collection, [keyof Data, string][]>> = {
  students: [['enrollments', 'student'], ['results', 'student']],
  instructors: [['assignments', 'instructor']],
  departments: [['students', 'dept'], ['instructors', 'dept'], ['courses', 'dept'], ['pairs', 'dept']],
  branches: [['students', 'branch'], ['instructors', 'branch'], ['courses', 'branch'], ['pairs', 'branch']],
  courses: [['topics', 'course'], ['questions', 'course'], ['exams', 'course'], ['enrollments', 'course'], ['assignments', 'course']],
  exams: [['results', 'exam']],
}
type ManageProps = { kind: Collection; data: Data; change: (data: Data) => void; adminEmail: string; role: Role; scope: string[]; courseFilter?: string; grades?: boolean; onTopics?: (id: string) => void }
export function Management({ kind, data, change, adminEmail, role, scope, courseFilter = '', grades = false, onTopics }: ManageProps) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({ course: courseFilter })
  const [edit, setEdit] = useState<Row | null>(null)
  const [remove, setRemove] = useState<Row | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [builder, setBuilder] = useState(false)
  const isPerson = kind === 'students' || kind === 'instructors'
  const needsPassword = role === 'Admin' && isPerson && edit?.id === ''
  const courseList = sortByName(data.courses.filter(c => role === 'Admin' || scope.includes(c.id)))
  const cOpts = options(courseList)
  const dOpts = options(data.departments)
  const bOpts = options(data.branches)
  const course = data.courses.find(c => c.id === values.course)
  const branchOpts = values.dept && kind !== 'pairs' ? bOpts.filter(b => data.pairs.some(p => p.dept === values.dept && p.branch === b.value)) : bOpts
  const courseField = { key: 'course', label: 'Course', options: cOpts }
  const pairFields = [{ key: 'dept', label: 'Department', options: dOpts }, { key: 'branch', label: 'Branch', options: branchOpts }]
  const choices = values.type === 'True/False' ? ['True', 'False'] : [values.option0, values.option1, values.option2, values.option3].map(v => v ?? '')
  const name = (key: keyof Data, id: string) => nameFor(data, key, id) ?? '—'
  const personFields: FieldSpec[] = [
    { key: 'firstName', label: 'First name', autoComplete: 'given-name' },
    { key: 'lastName', label: 'Last name', autoComplete: 'family-name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'gender', label: 'Gender', options: genders.map(value => ({ value, label: value })) },
    ...pairFields,
  ]
  const specs: Record<Collection, FieldSpec[]> = {
    students: personFields,
    instructors: [...personFields, { key: 'salary', label: 'Salary (EGP)', type: 'number', min: '0', step: '0.01' }, { key: 'hireDate', label: 'Hire date', type: 'date', min: '1900-01-01' }],
    departments: [{ key: 'name', label: 'Department name' }],
    branches: [{ key: 'name', label: 'Branch name' }],
    pairs: pairFields,
    courses: [{ key: 'name', label: 'Course name' }, { key: 'durationHours', label: 'Duration (hours)', type: 'number', min: '1' }, { key: 'maxDegree', label: 'Max degree', type: 'number', min: '0' }, { key: 'minDegree', label: 'Min degree', type: 'number', min: '0' }, { key: 'description', label: 'Description', type: 'textarea' }],
    topics: [courseField, { key: 'name', label: 'Topic name' }],
    questions: [courseField, { key: 'type', label: 'Question type', options: [{ value: 'MCQ', label: 'Multiple choice (MCQ)' }, { value: 'True/False', label: 'True/False' }] }, { key: 'text', label: 'Question', type: 'textarea' },
      ...(values.type === 'MCQ' ? choices.map((_, i) => ({ key: `option${i}`, label: `Choice ${i + 1}` })) : []),
      ...(values.type ? [{ key: 'correct', label: 'Correct answer', options: choices.map((s, i) => ({ value: String(i), label: s.trim() || `Choice ${i + 1}` })) }] : [])],
    exams: [],
    enrollments: [...(grades ? [] : [courseField, { key: 'student', label: 'Student', options: data.students.map(p => ({ value: p.id, label: personName(p) })) }]), { key: 'grade', label: 'Grade', type: 'number', min: '0', step: '0.01', optional: true }],
    assignments: [courseField, { key: 'instructor', label: 'Instructor', options: data.instructors.map(p => ({ value: p.id, label: personName(p) })) }],
  }
  const records = (data[kind] as Row[]).filter(r => role === 'Admin' || !r.course || scope.includes(get(r, 'course')))
  const courseOf = (r: Row) => data.courses.find(c => c.id === r.course)
  const departmentOf = (r: Row) => get(r, 'dept') || courseOf(r)?.dept || ''
  const branchOf = (r: Row) => get(r, 'branch') || courseOf(r)?.branch || ''
  const text = (r: Row) => [isPerson ? name(kind, r.id) : get(r, 'name'), get(r, 'email'), get(r, 'code'), get(r, 'text'), get(r, 'description'), get(r, 'type'), get(r, 'grade'), name('courses', get(r, 'course')), name('students', get(r, 'student')), name('instructors', get(r, 'instructor')), name('departments', departmentOf(r)), name('branches', branchOf(r))].join(' ').toLowerCase()
  const visible = records.filter(r => text(r).includes(query.trim().toLowerCase()) && Object.entries(filters).every(([k, v]) => !v || v === (k === 'dept' ? departmentOf(r) : k === 'branch' ? branchOf(r) : get(r, k))))
  const filterFields: FieldSpec[] = [
    ...(['topics', 'questions', 'enrollments', 'assignments', 'exams'].includes(kind) ? [courseField] : []),
    ...(['students', 'enrollments', 'assignments', 'courses'].includes(kind) ? [{ key: 'dept', label: 'Department', options: dOpts }, { key: 'branch', label: 'Branch', options: bOpts }] : []),
    ...(kind === 'questions' ? [{ key: 'type', label: 'Type', options: ['MCQ', 'True/False'].map(value => ({ value, label: value })) }] : []),
  ]
  const bold = (s: string) => <span className="font-semibold text-ink">{s}</span>
  const deptCell = (r: Row) => name('departments', departmentOf(r))
  const branchCell = (r: Row) => name('branches', branchOf(r))
  const courseCell = (r: Row) => bold(name('courses', get(r, 'course')))
  const personColumns: [string, (r: Row) => ReactNode][] = [
    ['First name', r => bold(get(r, 'firstName'))], ['Last name', r => bold(get(r, 'lastName') || '—')],
    ['Email', r => <span className="wrap-anywhere">{get(r, 'email')}</span>], ['Gender', r => get(r, 'gender') || '—'],
    ['Department', deptCell], ['Branch', branchCell],
  ]
  const cols: Record<Collection, [string, (r: Row) => ReactNode][]> = {
    students: personColumns,
    instructors: [...personColumns, ['Salary', r => typeof r.salary === 'number' ? salaryFormat.format(r.salary) : '—'], ['Hire date', r => r.hireDate ? displayDate(get(r, 'hireDate')) : '—']],
    departments: [['Department', r => bold(get(r, 'name'))], ['Branches', r => data.pairs.filter(p => p.dept === r.id).length]],
    branches: [['Branch', r => bold(get(r, 'name'))], ['Departments', r => data.pairs.filter(p => p.branch === r.id).length]],
    pairs: [['Department', deptCell], ['Branch', branchCell]],
    courses: [['Course', r => bold(get(r, 'name'))], ['Code', r => <Badge>{get(r, 'code')}</Badge>], ['Department', deptCell], ['Branch', branchCell]],
    topics: [['Topic', r => bold(get(r, 'name'))], ['Course', courseCell], ['Description', r => get(r, 'description')]],
    questions: [['Question', r => bold(get(r, 'text'))], ['Course', courseCell], ['Type', r => <Badge tone="blue">{get(r, 'type')}</Badge>], ['Correct answer', r => (r as Question).options[(r as Question).correct]]],
    exams: [['Exam', r => bold(get(r, 'name'))], ['Course', courseCell], ['Date', r => displayDate(get(r, 'date'))], ['Duration', r => `${r.duration} min`], ['Total mark', r => get(r, 'total')], ['Questions', r => (r as Exam).questions.length]],
    enrollments: [['Student', r => bold(name('students', get(r, 'student')))], ['Course', courseCell], ...(grades ? [] : [['Department', deptCell], ['Branch', branchCell]] as [string, (r: Row) => ReactNode][]), ['Grade', r => r.grade ? <Badge tone="green">{get(r, 'grade')}</Badge> : 'Not graded']],
    assignments: [['Instructor', r => bold(name('instructors', get(r, 'instructor')))], ['Course', courseCell]],
  }
  function open(row: Row) {
    setShowPassword(false)
    const draft = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, String(v)]))
    if (row.options) (row.options as string[]).forEach((v, i) => { draft[`option${i}`] = v })
    setValues({ course: filters.course || (cOpts.length === 1 ? cOpts[0].value : ''), ...(kind === 'questions' ? { type: 'MCQ' } : {}), ...draft }); setError(''); setEdit(row)
  }
  const same = (a: unknown, b: unknown) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase()
  async function save(e: FormEvent) {
    e.preventDefault()
    if (!edit || saving) return
    const row: Row = { ...edit, id: edit.id || uid() }
    for (const f of specs[kind]) {
      const value = (values[f.key] ?? '').trim()
      if (!f.optional && !value) { setError(`${f.label} is required.`); return }
      row[f.key] = value
    }
    if (kind === 'questions') {
      if (new Set(choices.map(v => v.trim().toLowerCase())).size !== choices.length || choices.some(v => !v.trim())) { setError('Enter distinct, non-empty choices.'); return }
      row.options = choices.map(v => v.trim()); row.correct = Number(values.correct)
      choices.forEach((_, i) => delete row[`option${i}`])
    }
    if (kind === 'students' || kind === 'instructors') {
      if (!data.pairs.some(p => p.dept === row.dept && p.branch === row.branch)) { setError('Select a valid department and branch combination.'); return }
      if (edit.id && (edit.dept !== row.dept || edit.branch !== row.branch)) {
        const used = (kind === 'students' && data.enrollments.some(x => x.student === edit.id)) || (kind === 'instructors' && data.assignments.some(x => x.instructor === edit.id))
        if (used) { setError('Remove linked enrollments or assignments before changing the department or branch.'); return }
      }
    }
    if (kind === 'pairs' && edit.id && (edit.dept !== row.dept || edit.branch !== row.branch) && [...data.students, ...data.instructors, ...data.courses].some(x => x.dept === edit.dept && x.branch === edit.branch)) { setError('This combination is in use and cannot be changed.'); return }
    if (isPerson) {
      if (!genders.some(gender => gender === row.gender)) { setError('Select a gender option.'); return }
      if ([...data.students, ...data.instructors, { id: 'admin', email: adminEmail }].some(x => x.id !== row.id && same(x.email, row.email))) { setError('This email is already in use.'); return }
    }
    if (kind === 'instructors') {
      const amount = Number(row.salary)
      if (!Number.isFinite(amount) || amount < 0) { setError('Enter a valid salary of zero or more.'); return }
      row.salary = amount
    }
    const unique: Partial<Record<Collection, string[]>> = { departments: ['name'], branches: ['name'], courses: ['name'], pairs: ['dept', 'branch'], topics: ['course', 'name'], enrollments: ['course', 'student'], assignments: ['course', 'instructor'] }
    const keys = unique[kind]
    if (keys && (data[kind] as Row[]).some(r => r.id !== row.id && keys.every(k => same(r[k], row[k])))) { setError('A matching record already exists.'); return }
    if (needsPassword) {
      if (!validPassword(values.password ?? '')) { setError('Use at least 8 characters, including a letter and a number.'); return }
      setSaving(true)
      try { row.password = values.password }
      catch { setError('Could not save the demo password. Try again.'); return }
      finally { setSaving(false) }
      setValues({})
    }
    change({ ...data, [kind]: edit.id ? (data[kind] as Row[]).map(r => r.id === edit.id ? row : r) : [...data[kind], row] })
    setEdit(null)
  }
  function deleteRecord() {
    if (!remove) return
    if ((linked[kind] ?? []).some(([k, field]) => (data[k] as Row[]).some(r => r[field] === remove.id)) ||
      (kind === 'pairs' && [...data.students, ...data.instructors, ...data.courses].some(r => r.dept === remove.dept && r.branch === remove.branch))) { setError('This record is in use. Remove its linked records first.'); return }
    if (isPerson) removeDemoPassword(remove.id)
    change({ ...data, [kind]: data[kind].filter(r => r.id !== remove.id) }); setRemove(null)
  }
  const actions = (r: Row) => <div className="flex flex-wrap items-center justify-end gap-0.5 sm:justify-start">
    {kind === 'courses' && onTopics && <Button kind="ghost" onClick={() => onTopics(r.id)}>Topics</Button>}
    {kind !== 'exams' && <Button kind="ghost" aria-label={grades ? 'Edit grade' : `Edit ${labels[kind]}`} className="w-11 px-0" onClick={() => open(r)}><Icon name="edit" size={17} /></Button>}
    {!grades && <Button kind="ghost" aria-label={`Delete ${labels[kind]}`} className="w-11 px-0 hover:text-brand" onClick={() => { setError(''); setRemove(r) }}><Icon name="trash" size={17} /></Button>}
  </div>
  return <>
    <div className={`${card} min-w-0`}>
      <div className="flex flex-wrap items-center gap-2 p-4 sm:p-5">
        <div className="relative w-full sm:w-60"><span className="absolute top-3 left-3 text-muted"><Icon name="search" size={18} /></span><input className={`${control} pl-9`} aria-label={`Search ${kind}`} placeholder={`Search ${kind === 'pairs' ? 'combinations' : kind}…`} value={query} onChange={e => setQuery(e.target.value)} /></div>
        {filterFields.map(f => <div key={f.key} className="min-w-36 flex-1 sm:flex-none"><Select items={f.options ?? []} aria-label={`Filter by ${f.label.toLowerCase()}`} placeholder={`All ${f.label.toLowerCase()}${f.key === 'branch' ? 'es' : 's'}`} value={filters[f.key] ?? ''} onChange={e => setFilters({ ...filters, [f.key]: e.target.value })} /></div>)}
        {!grades && <Button kind="primary" className="sm:ml-auto" onClick={() => kind === 'exams' ? setBuilder(true) : open({ id: '' })}><Icon name="plus" size={17} />{kind === 'exams' ? 'Create exam' : `Add ${labels[kind]}`}</Button>}
      </div>
      <div className="overflow-x-auto"><Table headers={[...cols[kind].map(([h]) => h), 'Actions']} rows={visible.map(r => ({ id: r.id, cells: [...cols[kind].map(([, cell]) => cell(r)), actions(r)] }))} /></div>
      <p className="border-t border-line px-5 py-3 text-muted">{visible.length} of {records.length} records</p>
    </div>
    {edit && <Modal title={grades ? 'Edit student grade' : `${edit.id ? 'Edit' : 'Add'} ${labels[kind]}`} onClose={() => { if (!saving) setEdit(null) }}>
      <form onSubmit={save} className="grid gap-4">
        {grades && <p className="text-muted">{name('students', get(edit, 'student'))} · {name('courses', get(edit, 'course'))}</p>}
        {specs[kind].map(spec => <FormField key={spec.key} spec={spec} value={values[spec.key] ?? ''} change={v => { setError(''); setValues({ ...values, [spec.key]: v, ...(spec.key === 'dept' ? { branch: '' } : spec.key === 'type' ? { correct: '' } : spec.key === 'course' ? { student: '', instructor: '' } : {}) }) }} />)}
        {needsPassword && <div>
          <Field label="Initial password"><span className="relative block"><input className={`${control} pr-12 font-normal`} type={showPassword ? 'text' : 'password'} autoComplete="new-password" aria-describedby="initial-password-help" required minLength={8} maxLength={100} value={values.password ?? ''} onChange={e => { setError(''); setValues({ ...values, password: e.target.value }) }} /><Button kind="ghost" className="absolute top-0 right-0 w-11 px-0" aria-pressed={showPassword} aria-label={showPassword ? 'Hide initial password' : 'Show initial password'} onClick={() => setShowPassword(!showPassword)}><Icon name={showPassword ? 'hidden' : 'eye'} size={18} /></Button></span></Field>
          <p id="initial-password-help" className="mt-1 text-muted">At least 8 characters with a letter and a number. Use a demo password, not a real one.</p>
        </div>}
        {error && <p role="alert" className="rounded-lg bg-[#fcecee] p-3 text-[#9d212b]">{error}</p>}
        <div className="flex justify-end gap-2"><Button disabled={saving} onClick={() => setEdit(null)}>Cancel</Button><Button disabled={saving} type="submit" kind="primary">{saving ? 'Saving…' : 'Save changes'}</Button></div>
      </form>
    </Modal>}
    {remove && <Modal title={`Delete ${labels[kind]}?`} onClose={() => setRemove(null)}><div className="grid gap-4"><p>This will permanently remove the record from this demo workspace.</p>{error && <p role="alert" className="text-brand">{error}</p>}<div className="flex justify-end gap-2"><Button onClick={() => setRemove(null)}>Cancel</Button><Button kind="primary" onClick={deleteRecord}>Delete record</Button></div></div></Modal>}
    {builder && <ExamBuilder courses={cOpts} questions={data.questions} onClose={() => setBuilder(false)} onSave={exam => { change({ ...data, exams: [...data.exams, exam] }); setBuilder(false) }} />}
  </>
}

function ExamBuilder({ courses, questions, onClose, onSave }: { courses: Option[]; questions: Question[]; onClose: () => void; onSave: (e: Exam) => void }) {
  const [step, setStep] = useState(0)
  const [info, setInfo] = useState({ name: '', course: '', date: dateOffset(0), duration: '30', total: '20' })
  const [counts, setCounts] = useState({ MCQ: '1', 'True/False': '1' })
  const [method, setMethod] = useState('random')
  const [picked, setPicked] = useState<string[]>([])
  const [error, setError] = useState('')
  const pool = questions.filter(q => q.course === info.course)
  const types = ['MCQ', 'True/False'] as const
  const steps = ['Exam details', 'Question counts', 'Selection', 'Preview', 'Confirm']
  const selected = picked.map(id => pool.find(q => q.id === id)).filter((q): q is Question => Boolean(q))
  function next(e: FormEvent) {
    e.preventDefault(); setError('')
    if (step === 0 && (!info.name.trim() || !info.course || info.date < dateOffset(0))) { setError('Enter a title, course and a current or future date.'); return }
    if (step === 1) {
      if (!types.some(t => +counts[t] > 0)) { setError('Choose at least one question.'); return }
      if (types.some(t => +counts[t] > pool.filter(q => q.type === t).length)) { setError('The requested question count exceeds the course question bank.'); return }
    }
    if (step === 2) {
      if (method === 'manual' && types.some(t => selected.filter(q => q.type === t).length !== +counts[t])) { setError('Select exactly the requested number of questions for each type.'); return }
      if (method === 'random') {
        setPicked(types.flatMap(t => {
          const group = pool.filter(q => q.type === t)
          for (let i = group.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [group[i], group[j]] = [group[j], group[i]] }
          return group.slice(0, +counts[t]).map(q => q.id)
        }))
      }
    }
    if (step === 4) { onSave({ id: uid(), ...info, name: info.name.trim(), duration: +info.duration, total: +info.total, questions: selected }); return }
    setStep(step + 1)
  }
  return <Modal title="Create exam" onClose={onClose}><form onSubmit={next} className="grid gap-4">
    <ol aria-label="Exam setup progress" className="grid grid-cols-5 gap-1">{steps.map((s, i) => <li key={s} aria-current={step === i ? 'step' : undefined} className={`rounded-md border-t-4 px-1 pt-2 text-xs font-semibold ${i <= step ? 'border-brand text-brand' : 'border-line text-muted'}`}>{i + 1}. {s}</li>)}</ol>
    <h3 className="text-base font-bold text-ink">{steps[step]}</h3>
    {step === 0 && <>
      <Field label="Exam title"><input className={control} value={info.name} required maxLength={100} onChange={e => setInfo({ ...info, name: e.target.value })} /></Field>
      <Field label="Course"><Select items={courses} placeholder="Select course" required value={info.course} onChange={e => { setInfo({ ...info, course: e.target.value }); setPicked([]) }} /></Field>
      <Field label="Date"><input className={control} type="date" min={dateOffset(0)} required value={info.date} onChange={e => setInfo({ ...info, date: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3">{(['duration', 'total'] as const).map(k => <Field key={k} label={k === 'duration' ? 'Duration (minutes)' : 'Total mark'}><input type="number" min="1" max={k === 'duration' ? 360 : 1000} required className={control} value={info[k]} onChange={e => setInfo({ ...info, [k]: e.target.value })} /></Field>)}</div>
    </>}
    {step === 1 && types.map(t => <Field key={t} label={`${t} questions (${pool.filter(q => q.type === t).length} available)`}><input type="number" min="0" step="1" required className={control} value={counts[t]} onChange={e => { setCounts({ ...counts, [t]: e.target.value }); setPicked([]) }} /></Field>)}
    {step === 2 && <>
      <fieldset className="grid gap-2"><legend className="mb-2 text-muted">How should questions be chosen?</legend>{['random', 'manual'].map(m => <label key={m} className="flex min-h-11 items-center gap-3 rounded-lg border border-line px-3"><input type="radio" name="method" checked={m === method} onChange={() => { setMethod(m); setPicked([]) }} className="accent-brand" />{m === 'random' ? 'Random selection' : 'Manual selection'}</label>)}</fieldset>
      {method === 'manual' && (pool.length ? <div className="grid max-h-56 gap-1 overflow-auto">{pool.map(q => <label key={q.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-line p-2"><input type="checkbox" checked={picked.includes(q.id)} className="accent-brand" onChange={e => setPicked(e.target.checked ? [...picked, q.id] : picked.filter(id => id !== q.id))} /><span>{q.text}</span><Badge>{q.type}</Badge></label>)}</div> : <Empty text="No questions for this course." />)}
    </>}
    {step === 3 && <ol className="grid list-decimal gap-3 pl-5">{selected.map(q => <li key={q.id}><span className="font-semibold text-ink">{q.text}</span><p className="text-muted">{q.type} · Correct answer: {q.options[q.correct]}</p></li>)}</ol>}
    {step === 4 && <div className="grid gap-2 rounded-lg bg-canvas p-4"><strong>{info.name}</strong><p>{displayDate(info.date)} · {info.duration} minutes · {info.total} marks</p><p>{selected.length} questions. Students enrolled in this course will see the exam.</p></div>}
    {error && <p role="alert" className="text-brand">{error}</p>}
    <div className="flex justify-end gap-2"><Button onClick={() => { if (!step) onClose(); else { setError(''); setStep(step - 1) } }}>{step ? 'Back' : 'Cancel'}</Button><Button type="submit" kind="primary">{step === 4 ? 'Publish exam' : 'Continue'}</Button></div>
  </form></Modal>
}
