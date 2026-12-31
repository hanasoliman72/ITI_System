import { type Role } from './types'

export const nav: Record<Role, [string, string][]> = {
  Student: [['Dashboard', 'dashboard'], ['My Courses', 'book'], ['Available Exams', 'file'], ['My Results', 'chart']],
  Instructor: [['Dashboard', 'dashboard'], ['My Courses', 'book'], ['Topics', 'layers'], ['Question Bank', 'question'], ['Exams', 'file'], ['Student Grades', 'chart']],
  Admin: [['Dashboard', 'dashboard'], ['Students', 'users'], ['Instructors', 'user'], ['Departments & Branches', 'building'], ['Courses', 'book'], ['Instructor Assignments', 'link'], ['Student Course Enrollment', 'check'], ['Exam Insights', 'chart']],
}

export const descriptions: Record<string, string> = {
  Students: 'Maintain student records and filter by department or branch.',
  Instructors: 'Manage the instructors in your academic workspace.',
  Courses: 'Manage the course catalog and associated topics.',
  Topics: 'Create and organize the learning topics for your courses.',
  'Question Bank': 'Build a reusable library of multiple-choice and true/false questions.',
  Exams: 'Build and publish assessments for students in your assigned courses.',
  'Student Grades': 'View academic grades for enrolled students.',
  'Instructor Assignments': 'Assign instructors to courses in matching departments and branches.',
  'Student Course Enrollment': 'Enroll students in courses in their department and branch.',
}

export const management = {
  Students: 'students', Instructors: 'instructors', Courses: 'courses', Topics: 'topics', 'Question Bank': 'questions', Exams: 'exams',
  'Student Grades': 'enrollments', 'Instructor Assignments': 'assignments', 'Student Course Enrollment': 'enrollments',
} as const

export const keyFor = (page: string) => page.toLowerCase().replace(' & ', '-').replaceAll(' ', '-')

export const allowed = (role: Role) => [...nav[role].map(([label]) => label), 'My Profile', 'Change Password']

export const readRoute = (role: Role) => {
  const [, slug, id] = window.location.hash.split('/')
  const page = allowed(role).find(p => keyFor(p) === slug) ?? 'Dashboard'
  return { page, id: id ?? '' }
}

export const setHash = (page: string, id = '', replace = false) => {
  const target = `#/${keyFor(page)}${id ? `/${id}` : ''}`
  if (window.location.hash !== target) window.history[replace ? 'replaceState' : 'pushState'](null, '', target)
}
