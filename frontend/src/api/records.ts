import { api } from './client'
import type { Data } from '../types'

export type Collection = Exclude<keyof Data, 'results'>
type Values = Record<string, string>

export async function saveRecord(kind: Collection, id: string, v: Values, data: Data) {
  const method = id ? 'PUT' : 'POST'
  const at = (base: string) => id ? `${base}/${id}` : base
  const ids = { DeptID: +v.dept, BranchID: +v.branch }
  const person = { ...ids, Fname: v.firstName, Lname: v.lastName, Email: v.email, Gender: v.gender, Phone: v.phone || null }
  switch (kind) {
    case 'students': {
      const body = { ...person, Address: v.address || null, Faculty: v.faculty || null, BirthDate: v.birthDate || null }
      return api(at('student'), method, id ? body : { ...body, Password: v.password })
    }
    case 'instructors': {
      const body = { ...person, Degree: v.degree || null, Salary: +v.salary, HireDate: v.hireDate || null }
      return api(at('instructors'), method, id ? body : { ...body, Password: v.password })
    }
    case 'departments': return api(at('admin/departments'), method, { Name: v.name, Description: v.description || null })
    case 'branches': return api(at('admin/branches'), method, { Name: v.name, Location: v.location || null, Phone: v.phone || null })
    case 'pairs': return api('admin/department-branches', 'POST', ids)
    case 'courses': return api(at('admin/courses'), method, { Name: v.name, Description: v.description || null, DurationHours: +v.durationHours, MaxDegree: +v.maxDegree, MinDegree: +v.minDegree })
    case 'topics': return api(at('topics'), method, { Name: v.name, CourseID: +v.course })
    case 'assignments': return api('admin/teaches', 'POST', { ...ids, CourseID: +v.course, InstructorID: +v.instructor })
    case 'enrollments': {
      const body = { StudentID: +v.student, CourseID: +v.course, Grade: v.grade ? +v.grade : null }
      if (!id) return api('enrollments', 'POST', body)
      if (id === `${v.student}-${v.course}`) return api(`enrollments/${id}`, 'PUT', body)
      // Student or course changed: add the new record first, so a failure keeps the old one
      await api('enrollments', 'POST', body)
      return api(`enrollments/${id}`, 'DELETE')
    }
    case 'questions': {
      const type = v.type === 'True/False' ? 'TF' : 'MCQ'
      const texts = type === 'TF' ? ['True', 'False'] : [v.option0, v.option1, v.option2, v.option3]
      return api('questions', 'POST', { Text: v.text, Mark: +v.mark, Type: type, CourseID: +v.course,
        Choices: texts.map((Text, i) => ({ ChoiceNumber: i + 1, Text, IsCorrect: i === +v.correct })) })
    }
  }
}

export function deleteRecord(kind: Collection, row: { id: string; dept?: unknown; branch?: unknown; student?: unknown; course?: unknown }) {
  if (kind === 'pairs') return api('admin/department-branches', 'DELETE', { DeptID: Number(row.dept), BranchID: Number(row.branch) })
  const paths: Partial<Record<Collection, string>> = {
    students: 'student', instructors: 'instructors', departments: 'admin/departments', branches: 'admin/branches',
    courses: 'admin/courses', topics: 'topics', questions: 'questions', exams: 'portal/exams', assignments: 'teaches', enrollments: 'enrollments',
  }
  return api(`${paths[kind]}/${row.id}`, 'DELETE')
}
