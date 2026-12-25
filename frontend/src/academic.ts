export type Role = 'Student' | 'Instructor' | 'Admin'
export const genders = ['Female', 'Male'] as const
export type Gender = typeof genders[number]
export type StudentDetails = { faculty?: string; phone?: string; address?: string; gender?: Gender; birthDate?: string }
export type Person = StudentDetails & { id: string; firstName: string; lastName: string; title?: string; email: string; dept: string; branch: string; salary?: number; hireDate?: string }
export type ProfileValues = StudentDetails & Pick<Person, 'firstName' | 'lastName' | 'email'>
export const personName = (person: Person | undefined) => person ? [person.title, person.firstName, person.lastName].filter(Boolean).join(' ') : ''
type LegacyPerson = Omit<Person, 'firstName' | 'lastName'> & { name?: string; firstName?: string; lastName?: string }
export function migratePerson({ name, firstName, lastName, title, ...record }: LegacyPerson): Person {
  if (firstName !== undefined && lastName !== undefined) return { ...record, title, firstName, lastName }
  const [given = '', ...family] = (name ?? '').replace(/^(Dr\.|Eng\.)\s+/, '').trim().split(/\s+/)
  return { ...record, title: title ?? name?.match(/^(Dr\.|Eng\.)\s+/)?.[1], firstName: firstName ?? given, lastName: lastName ?? family.join(' ') }
}
export type Named = { id: string; name: string }
export type Pair = { id: string; dept: string; branch: string }
export type Course = { id: string; name: string; code: string; dept: string; branch: string; description: string }
export type Topic = { id: string; course: string; name: string; description: string }
export type Question = { id: string; course: string; text: string; type: 'MCQ' | 'True/False'; options: string[]; correct: number }
export type Exam = { id: string; course: string; name: string; date: string; duration: number; total: number; questions: Question[] }
export type Result = { id: string; exam: string; student: string; score: number }
export type Enrollment = { id: string; student: string; course: string; grade: string }
export type Assignment = { id: string; instructor: string; course: string }
export type Data = { students: Person[]; instructors: Person[]; departments: Named[]; branches: Named[]; pairs: Pair[]; courses: Course[]; topics: Topic[]; questions: Question[]; exams: Exam[]; results: Result[]; enrollments: Enrollment[]; assignments: Assignment[] }
export const uid = () => globalThis.crypto.randomUUID()
export const dateOffset = (days: number) => {
  const d = new Date(); d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const displayDate = (value: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', options)
const questions: Question[] = [
  { id: 'q1', course: 'c1', text: 'Which data structure follows the Last In, First Out principle?', type: 'MCQ', options: ['Queue', 'Stack', 'Linked list', 'Binary tree'], correct: 1 },
  { id: 'q2', course: 'c1', text: 'Binary search requires the input collection to be sorted.', type: 'True/False', options: ['True', 'False'], correct: 0 },
  { id: 'q3', course: 'c1', text: 'What is the average time complexity of a hash table lookup?', type: 'MCQ', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], correct: 2 },
  { id: 'q4', course: 'c2', text: 'Which HTML element represents the primary navigation?', type: 'MCQ', options: ['<main>', '<section>', '<nav>', '<article>'], correct: 2 },
  { id: 'q5', course: 'c2', text: 'CSS Grid can control both rows and columns.', type: 'True/False', options: ['True', 'False'], correct: 0 },
  { id: 'q6', course: 'c3', text: 'A primary key uniquely identifies a row in a relational table.', type: 'True/False', options: ['True', 'False'], correct: 0 },
  { id: 'q7', course: 'c3', text: 'Which SQL clause filters rows before grouping?', type: 'MCQ', options: ['ORDER BY', 'WHERE', 'HAVING', 'SELECT'], correct: 1 },
  { id: 'q8', course: 'c4', text: 'A use case can describe how an actor interacts with a system.', type: 'True/False', options: ['True', 'False'], correct: 0 },
]
export const seed: Data = {
  students: [
    { id: 's1', firstName: 'Ahmed', lastName: 'Hassan', email: 'student@iti.demo', dept: 'd1', branch: 'b1', gender: 'Male', faculty: 'Faculty of Computers and Artificial Intelligence', phone: '+20 100 555 0123', address: 'Dokki, Giza', birthDate: '2002-05-14' },
    { id: 's2', firstName: 'Mariam', lastName: 'Adel', email: 'mariam@iti.demo', dept: 'd1', branch: 'b1', gender: 'Female' },
    { id: 's3', firstName: 'Omar', lastName: 'Khaled', email: 'omar@iti.demo', dept: 'd1', branch: 'b1', gender: 'Male' },
    { id: 's4', firstName: 'Nour', lastName: 'Salim', email: 'nour@iti.demo', dept: 'd2', branch: 'b2', gender: 'Female' },
    { id: 's5', firstName: 'Youssef', lastName: 'Amin', email: 'youssef@iti.demo', dept: 'd1', branch: 'b1', gender: 'Male' },
  ],
  instructors: [
    { id: 'i1', title: 'Dr.', firstName: 'Sara', lastName: 'Mahmoud', email: 'instructor@iti.demo', dept: 'd1', branch: 'b1', gender: 'Female', salary: 22000, hireDate: '2021-09-01' },
    { id: 'i2', title: 'Eng.', firstName: 'Omar', lastName: 'Nabil', email: 'omar.nabil@iti.demo', dept: 'd1', branch: 'b1', gender: 'Male', salary: 18500, hireDate: '2022-03-15' },
    { id: 'i3', title: 'Dr.', firstName: 'Mona', lastName: 'Adel', email: 'mona@iti.demo', dept: 'd2', branch: 'b2', gender: 'Female', salary: 21000, hireDate: '2022-10-01' },
  ],
  departments: [{ id: 'd1', name: 'Software Engineering' }, { id: 'd2', name: 'Data Science' }, { id: 'd3', name: 'Information Systems' }],
  branches: [{ id: 'b1', name: 'Smart Village' }, { id: 'b2', name: 'Alexandria' }, { id: 'b3', name: 'Assiut' }],
  pairs: [{ id: 'p1', dept: 'd1', branch: 'b1' }, { id: 'p2', dept: 'd2', branch: 'b2' }, { id: 'p3', dept: 'd3', branch: 'b3' }, { id: 'p4', dept: 'd1', branch: 'b2' }],
  courses: [
    { id: 'c1', name: 'Data Structures & Algorithms', code: 'CS201', dept: 'd1', branch: 'b1', description: 'Explore core data structures, efficient algorithms, and practical problem-solving strategies.' },
    { id: 'c2', name: 'Web Development', code: 'WD301', dept: 'd1', branch: 'b1', description: 'Build responsive, accessible web experiences with HTML, CSS, and JavaScript.' },
    { id: 'c3', name: 'Database Fundamentals', code: 'DB202', dept: 'd1', branch: 'b1', description: 'Learn relational modeling, SQL queries, and the fundamentals of database design.' },
    { id: 'c4', name: 'Software Engineering', code: 'SE401', dept: 'd1', branch: 'b1', description: 'Plan and deliver software through requirements, modeling, and testing.' },
  ],
  topics: [
    { id: 't1', course: 'c1', name: 'Arrays and linked lists', description: 'Compare the tradeoffs of contiguous and linked storage.' },
    { id: 't2', course: 'c1', name: 'Stacks and queues', description: 'Work through LIFO and FIFO structures and their use cases.' },
    { id: 't3', course: 'c1', name: 'Search and sort', description: 'Compare common search and sorting algorithms.' },
    { id: 't4', course: 'c2', name: 'Semantic HTML', description: 'Structure accessible pages with meaningful elements.' },
    { id: 't5', course: 'c2', name: 'Responsive layouts', description: 'Create fluid layouts with Flexbox and Grid.' },
    { id: 't6', course: 'c3', name: 'Relational models and SQL', description: 'Design relational tables and write basic queries.' },
    { id: 't7', course: 'c4', name: 'Requirements and use cases', description: 'Describe user goals and system behavior.' },
  ],
  questions,
  exams: [
    { id: 'e1', course: 'c1', name: 'Data Structures Midterm', date: dateOffset(0), duration: 60, total: 40, questions: questions.filter(q => q.course === 'c1') },
    { id: 'e2', course: 'c2', name: 'Web Development Quiz', date: dateOffset(3), duration: 30, total: 20, questions: questions.filter(q => q.course === 'c2') },
    { id: 'e3', course: 'c3', name: 'Database Fundamentals Quiz', date: dateOffset(8), duration: 45, total: 30, questions: questions.filter(q => q.course === 'c3') },
    { id: 'e4', course: 'c2', name: 'HTML & CSS Essentials', date: dateOffset(-4), duration: 45, total: 50, questions: questions.filter(q => q.course === 'c2') },
    { id: 'e5', course: 'c1', name: 'Algorithm Analysis Quiz', date: dateOffset(-10), duration: 30, total: 50, questions: questions.filter(q => q.course === 'c1') },
    { id: 'e6', course: 'c4', name: 'Software Design Basics', date: dateOffset(-14), duration: 30, total: 50, questions: questions.filter(q => q.course === 'c4') },
  ],
  results: [{ id: 'r1', exam: 'e4', student: 's1', score: 48 }, { id: 'r2', exam: 'e5', student: 's1', score: 46 }, { id: 'r3', exam: 'e6', student: 's1', score: 38 }],
  enrollments: [
    ...['c1', 'c2', 'c3', 'c4'].map((course, i) => ({ id: `n${i}`, student: 's1', course, grade: ['A', 'A+', 'B+', 'A−'][i] })),
    ...['s2', 's3', 's5'].flatMap((student, i) => ['c1', 'c2', 'c3'].slice(0, i + 1).map((course, j) => ({ id: `n${student}${j}`, student, course, grade: '' }))),
  ],
  assignments: [{ id: 'a1', instructor: 'i1', course: 'c1' }, { id: 'a2', instructor: 'i2', course: 'c2' }, { id: 'a3', instructor: 'i1', course: 'c3' }, { id: 'a4', instructor: 'i2', course: 'c4' }],
}
export const admin: Person = { id: 'admin', firstName: 'Salma', lastName: 'Ibrahim', email: 'admin@iti.demo', dept: '', branch: '' }
