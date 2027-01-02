import { StatusBadge } from '../student/StatusBadge'
import { ExamBuilder } from './ExamBuilder'
import type * as React from 'react'
import { message } from '../../api/client'
import { saveRecord, deleteRecord, type Collection } from '../../api/records'
import { Icon } from '../../components/icons'
import { control, card, Button, Badge, Field, Select, Modal, Table } from '../../components/ui'
import { type Role, genders, personName, type Question, type Data, displayDate, validPassword } from '../../types'
import { useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'

export type Option = { value: string; label: string }

export type Row = { id: string } & Record<string, unknown>

export type FieldSpec = { key: string; label: string; type?: string; options?: Option[]; optional?: boolean; min?: string; step?: string; autoComplete?: string }

export const options = (rows: { id: string; name: string }[]) => rows.map(r => ({ value: r.id, label: r.name }))

export const get = (r: Row, key: string) => String(r[key] ?? '')

export const labels: Record<Collection, string> = { students: 'student', instructors: 'instructor', departments: 'department', branches: 'branch', pairs: 'department–branch combination', courses: 'course', topics: 'topic', questions: 'question', exams: 'exam', enrollments: 'enrollment', assignments: 'assignment' }

export const nameFor = (d: Data, key: keyof Data, id: string) => key === 'students' || key === 'instructors'
  ? personName(d[key].find(person => person.id === id)) || undefined
  : (d[key] as Row[]).find(r => r.id === id)?.name as string | undefined

export const sortByName = <T extends { name: string }>(items: T[]) => [...items].sort((a, b) => a.name.localeCompare(b.name))

export const salaryFormat = new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' })

export function FormField({ spec, value, change }: { spec: FieldSpec; value: string; change: (s: string) => void }) {
  const shared = { value, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change(e.target.value), required: !spec.optional }
  // يمنع كتابة السالب والصيغة الأسية، ويمنع الكسور في الأعداد الصحيحة
  const blockKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (spec.type !== 'number') return
    const blocked = spec.step === '1' ? ['-', '+', 'e', 'E', '.'] : ['-', '+', 'e', 'E']
    if (blocked.includes(e.key)) e.preventDefault()
  }
  return <Field label={spec.label}>{spec.options ? <Select items={spec.options} placeholder={`Select ${spec.label.toLowerCase()}`} {...shared} /> : spec.type === 'textarea' ? <textarea className={control} rows={3} maxLength={800} {...shared} /> : <input className={`${control} min-w-0`} type={spec.type ?? 'text'} maxLength={spec.autoComplete ? 80 : 160} min={spec.min} step={spec.step} autoComplete={spec.autoComplete} onKeyDown={blockKeys} {...shared} />}</Field>
}

export type ManageProps = { kind: Collection; data: Data; reload: () => Promise<void>; role: Role; scope: string[]; courseFilter?: string; grades?: boolean; onTopics?: (id: string) => void; onResults?: (id: string) => void }

export function Management({ kind, data, reload, role, scope, courseFilter = '', grades = false, onTopics, onResults }: ManageProps) {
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
  const branchOpts = values.dept && kind !== 'pairs' && kind !== 'assignments' ? bOpts.filter(b => data.pairs.some(p => p.dept === values.dept && p.branch === b.value)) : bOpts
  const text_ = (key: string, label: string, optional = false, type = 'text'): FieldSpec => ({ key, label, optional, type })
  const num = (key: string, label: string, min = '0', step = '1', optional = false): FieldSpec => ({ key, label, type: 'number', min, step, optional })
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
    students: [...personFields, text_('phone', 'Phone', true), text_('address', 'Address', true), text_('faculty', 'Faculty', true), text_('birthDate', 'Birth date', true, 'date')],
    instructors: [...personFields, text_('phone', 'Phone', true), text_('degree', 'Degree', true), num('salary', 'Salary (EGP)', '0', '0.01'), text_('hireDate', 'Hire date', true, 'date')],
    departments: [text_('name', 'Department name'), text_('description', 'Description', true)],
    branches: [text_('name', 'Branch name'), text_('location', 'Location', true), text_('phone', 'Phone', true)],
    pairs: pairFields,
    courses: [text_('name', 'Course name'), text_('description', 'Description', true, 'textarea'), num('durationHours', 'Duration (hours)', '1'), num('maxDegree', 'Maximum degree', '1'), num('minDegree', 'Minimum degree')],
    topics: [courseField, text_('name', 'Topic name')],
    questions: [courseField, { key: 'type', label: 'Question type', options: ['MCQ', 'True/False'].map(value => ({ value, label: value })) }, text_('text', 'Question', false, 'textarea'), num('mark', 'Mark', '1'),
      ...(values.type === 'MCQ' ? choices.map((_, i) => text_(`option${i}`, `Choice ${i + 1}`)) : []),
      ...(values.type ? [{ key: 'correct', label: 'Correct answer', options: choices.map((s, i) => ({ value: String(i), label: s.trim() || `Choice ${i + 1}` })) }] : [])],
    exams: [courseField, text_('date', 'Date and time', false, 'datetime-local'), text_('duration', 'Duration (minutes)', false, 'number'), text_('mcq', 'MCQ questions', false, 'number'), text_('tf', 'True/False questions', false, 'number')],
    enrollments: [courseField, { key: 'student', label: 'Student', options: data.students.map(p => ({ value: p.id, label: personName(p) })) }],
    assignments: [courseField, { key: 'instructor', label: 'Instructor', options: data.instructors.map(p => ({ value: p.id, label: personName(p) })) }, ...pairFields],
  }
  const records = (data[kind] as Row[]).filter(r => role === 'Admin' || !r.course || scope.includes(get(r, 'course')))
  const studentOf = (r: Row) => data.students.find(s => s.id === r.student)
  const departmentOf = (r: Row) => get(r, 'dept') || studentOf(r)?.dept || ''
  const branchOf = (r: Row) => get(r, 'branch') || studentOf(r)?.branch || ''
  const text = (r: Row) => [isPerson ? name(kind, r.id) : get(r, 'name'), get(r, 'email'), get(r, 'code'), get(r, 'text'), get(r, 'description'), get(r, 'type'), get(r, 'grade'), name('courses', get(r, 'course')), name('students', get(r, 'student')), name('instructors', get(r, 'instructor')), name('departments', departmentOf(r)), name('branches', branchOf(r))].join(' ').toLowerCase()
  const visible = records.filter(r => text(r).includes(query.trim().toLowerCase()) && Object.entries(filters).every(([k, v]) => !v || v === (k === 'dept' ? departmentOf(r) : k === 'branch' ? branchOf(r) : get(r, k))))
  const filterFields: FieldSpec[] = [
    ...(['topics', 'questions', 'enrollments', 'assignments', 'exams'].includes(kind) ? [courseField] : []),
    ...(['students', 'enrollments', 'assignments'].includes(kind) ? [{ key: 'dept', label: 'Department', options: dOpts }, { key: 'branch', label: 'Branch', options: bOpts }] : []),
    ...(kind === 'questions' ? [{ key: 'type', label: 'Type', options: ['MCQ', 'True/False'].map(value => ({ value, label: value })) }] : []),
  ]
  const bold = (s: string) => <span className="font-semibold text-ink">{s}</span>
  const deptCell = (r: Row) => name('departments', departmentOf(r))
  const branchCell = (r: Row) => name('branches', branchOf(r))
  const courseCell = (r: Row) => bold(name('courses', get(r, 'course')))
  const statusCell = (r: Row) => {
  const c = data.courses.find(c => c.id === r.course)
  if (!c?.maxDegree || c.minDegree == null) return '—'
  if (r.grade) return <StatusBadge value={Number(r.grade)} min={c.minDegree} />
  // مفيش Grade: ناخد نتيجة آخر امتحان للطالب في المادة
  const last = data.results
    .filter(x => x.student === r.student)
    .map(x => ({ score: x.score, exam: data.exams.find(e => e.id === x.exam) }))
    .filter(x => x.exam?.course === r.course)
    .sort((a, b) => new Date(b.exam!.date).getTime() - new Date(a.exam!.date).getTime())[0]
  if (!last) return '—'
  return <StatusBadge value={last.score * c.maxDegree} min={c.minDegree * last.exam!.total} />
}
const shown = grades ? visible.filter(r => statusCell(r) !== '—') : visible
  const personColumns: [string, (r: Row) => ReactNode][] = [
    ['First name', r => bold(get(r, 'firstName'))], ['Last name', r => bold(get(r, 'lastName') || '—')],
    ['Email', r => <span className="wrap-anywhere">{get(r, 'email')}</span>], ['Gender', r => get(r, 'gender') || '—'],
    ['Department', deptCell], ['Branch', branchCell],
  ]
  const resultRows = data.results.flatMap(x => {
  const exam = data.exams.find(e => e.id === x.exam)
  const c = data.courses.find(c => c.id === exam?.course)
  if (!exam || !c?.maxDegree || c.minDegree == null) return []
  if (role !== 'Admin' && !scope.includes(exam.course)) return []
  if (filters.course && filters.course !== exam.course) return []
  const student = data.students.find(s => s.id === x.student)
  if (filters.dept && filters.dept !== student?.dept) return []
  if (filters.branch && filters.branch !== student?.branch) return []
  const studentName = name('students', x.student)
  if (!`${studentName} ${c.name}`.toLowerCase().includes(query.trim().toLowerCase())) return []
  return [{ id: x.id, cells: [studentName, c.name, exam.name, `${x.score} / ${exam.total}`,
    <StatusBadge value={x.score * c.maxDegree} min={c.minDegree * exam.total} />] }]
})
  const cols: Record<Collection, [string, (r: Row) => ReactNode][]> = {
    students: [...personColumns, ['GPA', r => typeof r.gpa === 'number' ? r.gpa.toFixed(2) : '—']],
    instructors: [...personColumns, ['Salary', r => typeof r.salary === 'number' ? salaryFormat.format(r.salary) : '—'], ['Hire date', r => r.hireDate ? displayDate(get(r, 'hireDate')) : '—']],
    departments: [['Department', r => bold(get(r, 'name'))], ['Branches', r => data.pairs.filter(p => p.dept === r.id).length]],
    branches: [['Branch', r => bold(get(r, 'name'))], ['Departments', r => data.pairs.filter(p => p.branch === r.id).length]],
    pairs: [['Department', deptCell], ['Branch', branchCell]],
    courses: [['Course', r => bold(get(r, 'name'))], ['Hours', r => get(r, 'durationHours')], ['Max degree', r => get(r, 'maxDegree')], ['Min degree', r => get(r, 'minDegree')]],
    topics: [['Topic', r => bold(get(r, 'name'))], ['Course', courseCell]],
    questions: [['Question', r => bold(get(r, 'text'))], ['Course', courseCell], ['Type', r => <Badge tone="blue">{get(r, 'type')}</Badge>], ['Correct answer', r => (r as Question).options[(r as Question).correct]]],
    exams: [['Exam', r => bold(get(r, 'name'))], ['Course', courseCell], ['Date', r => displayDate(get(r, 'date'))], ['Duration', r => `${r.duration} min`], ['Total mark', r => get(r, 'total')], ['Questions', r => get(r, 'questionCount')]],
    enrollments: [['Student', r => bold(name('students', get(r, 'student')))], ['Course', courseCell], ...(grades ? [] : [['Department', deptCell], ['Branch', branchCell]] as [string, (r: Row) => ReactNode][]), ['Grade', r => r.grade ? <Badge tone="green">{get(r, 'grade')}</Badge> : 'Not graded'],
         ['Status', statusCell]],
    assignments: [['Instructor', r => bold(name('instructors', get(r, 'instructor')))], ['Course', courseCell], ['Department', deptCell], ['Branch', branchCell]],
  }
  function open(row: Row) {
    setShowPassword(false)
    const draft = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, String(v)]))
    if (row.options) (row.options as string[]).forEach((v, i) => { draft[`option${i}`] = v })
    setValues({ mcq: '1', tf: '1', duration: '30', course: filters.course || (cOpts.length === 1 ? cOpts[0].value : ''), ...(kind === 'questions' ? { type: 'MCQ' } : {}), ...draft }); setError(''); setEdit(row)
  }
  async function run(task: () => Promise<unknown>, done: () => void) {
    if (saving) return
    setSaving(true); setError('')
    try { await task(); await reload(); done() } catch (x) { setError(message(x)) } finally { setSaving(false) }
  }
  function validateNumbers() {
    for (const f of specs[kind]) {
      const v = (values[f.key] ?? '').trim()
      if (f.type !== 'number' || v === '') continue
      const n = Number(v)
      const min = Number(f.min ?? 0)
      if (!Number.isFinite(n) || n < min) return `${f.label} must be at least ${min}.`
      if (f.step === '1' && !Number.isInteger(n)) return `${f.label} must be a whole number.`
    }
    if (kind === 'courses' && Number(values.minDegree) > Number(values.maxDegree)) return 'Minimum degree cannot exceed maximum degree.'
    return ''
  }
  function save(e: FormEvent) {
    e.preventDefault()
    if (!edit) return
    const numberError = validateNumbers()
    if (numberError) { setError(numberError); return }
    for (const f of specs[kind]) if (!f.optional && !(values[f.key] ?? '').trim()) { setError(`${f.label} is required.`); return }
    if (kind === 'questions' && (new Set(choices.map(v => v.trim().toLowerCase())).size !== choices.length || choices.some(v => !v.trim()))) { setError('Enter distinct, non-empty choices.'); return }
    if (needsPassword && !validPassword(values.password ?? '')) { setError('Use at least 8 characters, including a letter and a number.'); return }
    run(() => saveRecord(kind, edit.id, values, data), () => setEdit(null))
  }
  function confirmDelete() { if (remove) run(() => deleteRecord(kind, remove), () => setRemove(null)) }
  const editable = ['students', 'instructors', 'departments', 'branches', 'courses', 'topics'].includes(kind)
  const actions = (r: Row) => <div className="flex flex-wrap items-center justify-end gap-0.5 sm:justify-start">
    {kind === 'courses' && onTopics && <Button kind="ghost" onClick={() => onTopics(r.id)}>Topics</Button>}
    {kind === 'exams' && onResults && <Button kind="ghost" onClick={() => onResults(r.id)}>View results</Button>}
    {(editable || (kind === 'enrollments' && !grades && !r.grade)) && <Button kind="ghost" aria-label={grades ? 'Edit grade' : `Edit ${labels[kind]}`} className="w-11 px-0" onClick={() => open(r)}><Icon name="edit" size={17} /></Button>}
    {!grades && <Button kind="ghost" aria-label={`Delete ${labels[kind]}`} className="w-11 px-0 hover:text-brand" onClick={() => { setError(''); setRemove(r) }}><Icon name="trash" size={17} /></Button>}
  </div>
  return <>
    <div className={`${card} min-w-0`}>
      <div className="flex flex-wrap items-center gap-2 p-4 sm:p-5">
        <div className="relative w-full sm:w-60"><span className="absolute top-3 left-3 text-muted"><Icon name="search" size={18} /></span><input className={`${control} pl-9`} aria-label={`Search ${kind}`} placeholder={`Search ${kind === 'pairs' ? 'combinations' : kind}…`} value={query} onChange={e => setQuery(e.target.value)} /></div>
        {filterFields.map(f => <div key={f.key} className="min-w-36 flex-1 sm:flex-none"><Select items={f.options ?? []} aria-label={`Filter by ${f.label.toLowerCase()}`} placeholder={`All ${f.label.toLowerCase()}${f.key === 'branch' ? 'es' : 's'}`} value={filters[f.key] ?? ''} onChange={e => setFilters({ ...filters, [f.key]: e.target.value })} /></div>)}
        {!grades && <Button kind="primary" className="sm:ml-auto" onClick={() => kind === 'exams' ? setBuilder(true) : open({ id: '' })}><Icon name="plus" size={17} />{kind === 'exams' ? 'Create exam' : `Add ${labels[kind]}`}</Button>}
      </div>
           <div className="overflow-x-auto">{grades
        ? <Table headers={['Student', 'Course', 'Exam', 'Mark', 'Status']} empty="No results yet." rows={resultRows} />
        : <Table headers={[...cols[kind].map(([h]) => h), 'Actions']} rows={shown.map(r => ({ id: r.id, cells: [...cols[kind].map(([, cell]) => cell(r)), actions(r)] }))} />}</div>
      <p className="border-t border-line px-5 py-3 text-muted">{grades ? `${resultRows.length} results` : `${shown.length} of ${records.length} records`}</p>
    </div>
    {edit && <Modal title={grades ? 'Edit student grade' : `${edit.id ? 'Edit' : 'Add'} ${labels[kind]}`} onClose={() => { if (!saving) setEdit(null) }}>
      <form onSubmit={save} className="grid gap-4">
        {grades && <p className="text-muted">{name('students', get(edit, 'student'))} · {name('courses', get(edit, 'course'))}</p>}
        {specs[kind].map(spec => <FormField key={spec.key} spec={spec} value={values[spec.key] ?? ''} change={v => { setError(''); setValues({ ...values, [spec.key]: v, ...(spec.key === 'dept' ? { branch: '' } : spec.key === 'type' ? { correct: '' } : spec.key === 'course' ? { student: '', instructor: '' } : {}) }) }} />)}
        {needsPassword && <div>
          <Field label="Initial password"><span className="relative block"><input className={`${control} pr-12 font-normal`} type={showPassword ? 'text' : 'password'} autoComplete="new-password" aria-describedby="initial-password-help" required minLength={8} maxLength={100} value={values.password ?? ''} onChange={e => { setError(''); setValues({ ...values, password: e.target.value }) }} /><Button kind="ghost" className="absolute top-0 right-0 w-11 px-0" aria-pressed={showPassword} aria-label={showPassword ? 'Hide initial password' : 'Show initial password'} onClick={() => setShowPassword(!showPassword)}><Icon name={showPassword ? 'hidden' : 'eye'} size={18} /></Button></span></Field>
          <p id="initial-password-help" className="mt-1 text-muted">At least 8 characters with a letter and a number. </p>
        </div>}
        {error && <p role="alert" className="rounded-lg bg-[#fcecee] p-3 text-[#9d212b]">{error}</p>}
        <div className="flex justify-end gap-2"><Button disabled={saving} onClick={() => setEdit(null)}>Cancel</Button><Button disabled={saving} type="submit" kind="primary">{saving ? 'Saving…' : 'Save changes'}</Button></div>
      </form>
    </Modal>}
    {remove && <Modal title={`Delete ${labels[kind]}?`} onClose={() => setRemove(null)}><div className="grid gap-4"><p>This will permanently remove the record from the database.</p>{error && <p role="alert" className="text-brand">{error}</p>}<div className="flex justify-end gap-2"><Button onClick={() => setRemove(null)}>Cancel</Button><Button kind="primary" disabled={saving} onClick={confirmDelete}>Delete record</Button></div></div></Modal>}
    {builder && <ExamBuilder data={data} scope={scope} onClose={() => setBuilder(false)} onSaved={reload} />}
  </>
}
