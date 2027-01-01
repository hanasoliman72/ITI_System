
export type Role = 'Student' | 'Instructor' | 'Admin'

export const genders = ['Female', 'Male'] as const

export type Gender = typeof genders[number]

export type StudentDetails = { faculty?: string; phone?: string; address?: string; gender?: Gender; birthDate?: string }

export type Person = StudentDetails & { id: string; firstName: string; lastName: string; title?: string; email: string; dept: string; branch: string; salary?: number; degree?: string; hireDate?: string ; gpa?: number }

export type ProfileValues = StudentDetails & Pick<Person, 'firstName' | 'lastName' | 'email'>

export const personName = (person: Person | undefined) => person ? [person.title, person.firstName, person.lastName].filter(Boolean).join(' ') : ''

export type Named = { id: string; name: string; description?: string; location?: string; phone?: string }

export type Pair = { id: string; dept: string; branch: string }

export type Course = { id: string; name: string; code: string; dept: string; branch: string; description: string; durationHours?: number; maxDegree?: number; minDegree?: number }

export type Topic = { id: string; course: string; name: string; description: string }

export type Question = { id: string; course: string; text: string; type: 'MCQ' | 'True/False'; options: string[]; correct: number; mark?: number; numbers?: number[] }

export type Exam = { id: string; course: string; name: string; date: string; duration: number; total: number; questions: Question[]; questionCount?: number; start?: string }

export type Result = { id: string; exam: string; student: string; score: number }

export type Enrollment = { id: string; student: string; course: string; grade: string }

export type Assignment = { id: string; instructor: string; course: string }

export type Data = { students: Person[]; instructors: Person[]; departments: Named[]; branches: Named[]; pairs: Pair[]; courses: Course[]; topics: Topic[]; questions: Question[]; exams: Exam[]; results: Result[]; enrollments: Enrollment[]; assignments: Assignment[] }

export const dateOffset = (days: number) => {
  const d = new Date(); d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const displayDate = (value: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', options)

export const validPassword = (password: string) => password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
