import { useState, type FormEvent } from 'react'
import { api, message } from '../../api/client'
import { Button, Field, Modal, Select, control } from '../../components/ui'
import type { Data, Question } from '../../types'

export function ExamBuilder({ data, scope, course, studentIds, onClose, onSaved }: { data: Data; scope: string[]; course?: string; studentIds?: string[]; onClose: () => void; onSaved: () => Promise<void> }) {
  const [v, setV] = useState({ course: course ?? '', date: '', duration: '30', mcq: '1', tf: '1' })
  const [draft, setDraft] = useState<{ id: number; questions: Question[] } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pool = data.questions.filter(q => q.course === v.course)
  const count = (type: Question['type']) => pool.filter(q => q.type === type).length
  async function run(task: () => Promise<void>) {
    setBusy(true); setError('')
    try { await task() } catch (x) { setError(message(x)) } finally { setBusy(false) }
  }
  function next(e: FormEvent) {
    e.preventDefault()
    if (+v.mcq > count('MCQ') || +v.tf > count('True/False')) return setError('Not enough questions in this course.')
    if (+v.mcq + +v.tf === 0) return setError('Choose at least one question.')
    if (new Date(v.date).getTime() <= Date.now()) return setError('Choose a future date and time.')
    run(async () => {
      const courseTitle = data.courses.find(c => c.id === v.course)!.name
      const exam = await api<{ examId: number; questionIds: number[] }>('exams', 'POST', 
     {
        course: courseTitle, numOfTF: +v.tf, numOfMCQ: +v.mcq,
        examDate: new Date(v.date).toISOString(), duration: +v.duration,
        studentIds, // لو undefined يبقى امتحان عادي للكل
      })
      setDraft({ id: exam.examId, questions: pool.filter(q => exam.questionIds.includes(+q.id)) })
    })
  }
  const publish = () => run(async () => { await onSaved(); onClose() })
  const discard = (close: boolean) => run(async () => {
    await api(`portal/exams/${draft!.id}`, 'DELETE'); await onSaved()
    if (close) onClose(); else setDraft(null)
  })
  const input = (key: 'date' | 'duration' | 'mcq' | 'tf', label: string, type = 'number') =>
    <Field label={label}><input className={control} type={type} min={key === 'duration' ? 1 : 0} required value={v[key]} step={type === 'number' ? 1 : undefined}
      onKeyDown={e => { if (type === 'number' && ['-', '+', 'e', 'E', '.'].includes(e.key)) e.preventDefault() }} onChange={e => setV({ ...v, [key]: e.target.value })} /></Field>
  return <Modal title={draft ? 'Exam published' : 'Create exam'} onClose={() => { if (busy) return; if (draft) publish(); else onClose() }}>
    {!draft ? <form className="grid gap-4" onSubmit={next}>
      <Field label="Course"><Select placeholder="Select course" required items={data.courses.filter(c => scope.includes(c.id)).map(c => ({ value: c.id, label: c.name }))} value={v.course} onChange={e => setV({ ...v, course: e.target.value })} /></Field>
      {input('date', 'Date and time', 'datetime-local')}{input('duration', 'Duration (minutes)')}
      {input('mcq', `MCQ questions (${count('MCQ')} available)`)}{input('tf', `True/False questions (${count('True/False')} available)`)}
      {error && <p role="alert" className="text-brand">{error}</p>}
      <Button type="submit" kind="primary" disabled={busy}>Generate and preview</Button>
    </form> : <div className="grid gap-4">
      <p className="text-muted">{new Date(v.date).toLocaleString()}, {v.duration} minutes, {draft.questions.reduce((sum, q) => sum + (q.mark ?? 0), 0)} marks</p>
      <ol className="grid list-decimal gap-3 pl-5">{draft.questions.map(q => <li key={q.id}><p className="font-semibold text-ink">{q.text}</p>
        <ul>{q.options.map((o, i) => <li key={i} className={i === q.correct ? 'font-semibold text-ink' : 'text-muted'}>{o}{i === q.correct && ' (correct)'}</li>)}</ul></li>)}</ol>
      {error && <p role="alert" className="text-brand">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2"><Button disabled={busy} onClick={() => discard(false)}>Delete and start again</Button><Button kind="primary" disabled={busy} onClick={publish}>Done</Button></div>
    </div>}
  </Modal>
}
