import { api } from './client'
import type { Data, Person, Role } from '../types'

export const emptyData: Data = { students: [], instructors: [], departments: [], branches: [], pairs: [], courses: [], topics: [], questions: [], exams: [], results: [], enrollments: [], assignments: [] }
const day = (v?: string | null) => v?.slice(0, 10) ?? ''
const person = (p: any, id: number): Person => ({
  id: String(id), firstName: p.fname, lastName: p.lname, email: p.email, dept: String(p.deptID), branch: String(p.branchID),
  gender: p.gender, phone: p.phone ?? '', address: p.address ?? '', faculty: p.faculty ?? '', degree: p.degree ?? '',
  birthDate: day(p.birthDate), hireDate: day(p.hireDate), salary: p.salary, gpa: p.gpa,
})

export async function loadData(role: Role): Promise<Data> {
  const [base, extra] = await Promise.all([api('data'), api('portal/academics')])
  const data: Data = {
    ...emptyData, ...base,
    enrollments: base.enrollments.map((e: any) => ({ ...e, grade: e.grade.replace(/[,٫]/, '.') })),
    assignments: base.assignments.map((a: any) => { const [, branch, dept] = a.id.split('-'); return { ...a, branch, dept } }),
    results: extra.results,
    exams: extra.exams.map((e: any) => ({ ...e, date: new Date(e.date).toLocaleDateString('en-CA'), start: e.date, questions: [] })),
    questions: extra.questions.map((q: any) => ({ ...q, type: q.type === 'TF' ? 'True/False' : 'MCQ' })),
  }
  if (role === 'Student') {
    data.instructors = extra.teachers.map((t: any) => ({ id: t.id, firstName: t.name, lastName: '', email: '', dept: '', branch: '' }))
    data.assignments = extra.teachers.map((t: any) => ({ id: `${t.course}-${t.id}`, course: t.course, instructor: t.id }))
  }
  if (role === 'Admin') {
    const [students, instructors, departments, branches, links] = await Promise.all(
      ['student/students', 'instructors', 'admin/departments', 'admin/branches', 'admin/department-branches'].map(p => api<any[]>(p)))
    data.students = students.map(s => person(s, s.studentID))
    data.instructors = instructors.map(i => person(i, i.instructorID))
    data.departments = departments.map(d => ({ id: String(d.deptId), name: d.name, description: d.description ?? '' }))
    data.branches = branches.map(b => ({ id: String(b.branchId), name: b.name, location: b.location ?? '', phone: b.phone ?? '' }))
    data.pairs = links.map(l => ({ id: `${l.deptId}-${l.branchId}`, dept: String(l.deptId), branch: String(l.branchId) }))
  }
  return data
}
