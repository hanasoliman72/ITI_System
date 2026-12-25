import { personName, type Data } from '../../types'

export const examEnd = (e: { start?: string; duration: number }) => new Date(e.start ?? 0).getTime() + e.duration * 60_000
export const isOpen = (e: { start?: string; duration: number }) => Date.now() >= new Date(e.start ?? 0).getTime() && Date.now() < examEnd(e)

export function instructorFor(data: Data, id: string) {
  return data.assignments.filter(a => a.course === id).map(a => personName(data.instructors.find(i => i.id === a.instructor))).filter(Boolean).join(', ') || 'Not assigned'
}

export function courseName(data: Data, id: string) { return data.courses.find(c => c.id === id)?.name ?? 'Course unavailable' }

export const scorePct = (score: number, total: number) => `${Math.round(score / total * 100)}%`

export type Props = { data: Data; student: string }

export const studentResults = (data: Data, student: string) => data.results.filter(r => r.student === student).slice().reverse().sort((a, b) => (data.exams.find(e => e.id === b.exam)?.date ?? '').localeCompare(data.exams.find(e => e.id === a.exam)?.date ?? ''))
