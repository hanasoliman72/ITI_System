import { type Data, type Person, type Role, seed } from './academic'

export async function api<T = any>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api/${url}`, { method, credentials: 'include', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text()
  let json: any
  try { json = text ? JSON.parse(text) : undefined } catch { /* not JSON */ }
  if (!res.ok) throw new Error(json?.error ?? json?.title ?? (res.status === 401 ? 'The email or password is incorrect, or your session ended.' : `Request failed (${res.status}).`))
  return json as T
}

export const emptyData: Data = { ...seed, students: [], instructors: [], departments: [], branches: [], pairs: [], courses: [], topics: [], questions: [], exams: [], results: [], enrollments: [], assignments: [] }

const person = (p: any, id: number): Person => ({
  id: String(id), firstName: p.fname, lastName: p.lname, email: p.email, dept: String(p.deptID), branch: String(p.branchID),
  gender: p.gender, phone: p.phone ?? '', address: p.address ?? '', faculty: p.faculty ?? '', birthDate: p.birthDate?.slice(0, 10) ?? '',
  salary: p.salary, hireDate: p.hireDate?.slice(0, 10) ?? '',
})

export async function login(role: Role, email: string, password: string) {
  const res = await api<{ id: number }>(`auth/${role.toLowerCase()}/login`, 'POST', { email, password })
  const me: Person = role === 'Student' ? person(await api('student/me'), res.id)
    : { id: role === 'Admin' ? 'admin' : String(res.id), firstName: email.split('@')[0], lastName: '', email, dept: '', branch: '' }
  return { role, id: me.id, me }
}

export async function load(role: Role): Promise<Data> {
  const rest = await api<Partial<Data>>('data')
  if (role !== 'Admin') return { ...emptyData, ...rest }
  const { students: _s, instructors: _i, ...shared } = rest
  return { ...(await loadAdmin()), ...shared }
}

async function loadAdmin(): Promise<Data> {
  const [students, instructors, departments, branches, pairs] = await Promise.all(
    ['student/students', 'instructors', 'admin/departments', 'admin/branches', 'admin/department-branches'].map(u => api<any[]>(u)))
  return {
    ...emptyData,
    students: students.map(s => person(s, s.studentID)),
    instructors: instructors.map(i => person(i, i.instructorID)),
    departments: departments.map(d => ({ id: String(d.deptId), name: d.name, description: d.description })),
    branches: branches.map(b => ({ id: String(b.branchId), name: b.name, location: b.location, phone: b.phone })),
    pairs: pairs.map(p => ({ id: `${p.deptId}-${p.branchId}`, dept: String(p.deptId), branch: String(p.branchId) })),
  }
}

const paths = { students: 'student', instructors: 'instructors', departments: 'admin/departments', branches: 'admin/branches', pairs: 'admin/department-branches', courses: 'admin/courses', topics: 'topics', assignments: 'teaches', enrollments: 'enrollments' } as const

function body(kind: string, r: any) {
  if (kind === 'courses') return { name: r.name, description: r.description || null, durationHours: +r.durationHours, maxDegree: +r.maxDegree, minDegree: +r.minDegree }
  if (kind === 'topics') return { name: r.name, courseID: +r.course }
  if (kind === 'assignments') return { courseID: +r.course, instructorID: +r.instructor }
  if (kind === 'enrollments') return { studentID: +r.student, courseID: +r.course, grade: r.grade ? Number(r.grade) : null }
  if (kind === 'pairs') return { deptID: +r.dept, branchID: +r.branch }
  if (kind === 'departments' || kind === 'branches') return { name: r.name, description: r.description || null, location: r.location || null, phone: r.phone || null }
  return {
    deptID: +r.dept, branchID: +r.branch, fname: r.firstName, lname: r.lastName, email: r.email, password: r.password, gender: r.gender,
    phone: r.phone || null, address: r.address || null, faculty: r.faculty || null, birthDate: r.birthDate || null,
    salary: Number(r.salary ?? 0), hireDate: r.hireDate || null,
  }
}

// Sends whatever the UI added, edited or deleted to the backend
export async function sync(before: Data, after: Data) {
  if (before.questions !== after.questions || before.exams !== after.exams) throw new Error('Questions and exams are not connected yet, so this was not saved.')
  for (const kind of Object.keys(paths) as (keyof typeof paths)[]) {
    const oldRows = before[kind] as any[], newRows = after[kind] as any[], path = paths[kind]
    for (const row of newRows) {
      const old = oldRows.find(o => o.id === row.id)
      if (old === row) continue
      if (!old) await api(path, 'POST', body(kind, row))
      else if (kind === 'assignments' || (kind === 'enrollments' && (old as any).student + '-' + (old as any).course !== row.student + '-' + row.course)) {
        await api(`${path}/${old.id}`, 'DELETE'); await api(path, 'POST', body(kind, row))
      }
      else if (kind !== 'pairs') await api(`${path}/${row.id}`, 'PUT', body(kind, row))
    }
    for (const old of oldRows) if (!newRows.some(r => r.id === old.id))
      await (kind === 'pairs' ? api(path, 'DELETE', body(kind, old)) : api(`${path}/${old.id}`, 'DELETE'))
  }
}
