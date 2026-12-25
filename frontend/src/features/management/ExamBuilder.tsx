import { useState, type FormEvent } from 'react'
import { api, message } from '../../api/client'
import { Button, Field, Modal, Select, control } from '../../components/ui'
import type { Data, Question } from '../../types'

const shuffle = <T,>(items: T[]) => items.map(item => [Math.random(), item] as const).sort((a, b) => a[0] - b[0]).map(x => x[1])

export function ExamBuilder({ data, scope, onClose, onSaved }: { data: Data; scope: string[]; onClose: () => void; onSaved: () => Promise<void> }) {
  const [v, setV] = useState({ course: '', date: '', duration: '30', mcq: '1', tf: '1' })
  const [preview, setPreview] = useState<Question[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pool = data.questions.filter(q => q.course === v.course)
  const count = (type: Question['type']) => pool.filter(q => q.type === type).length
  const pick = () => [...shuffle(pool.filter(q => q.type === 'MCQ')).slice(0, +v.mcq), ...shuffle(pool.filter(q => q.type === 'True/False')).slice(0, +v.tf)]
  function next(e: FormEvent) {
    e.preventDefault(); setError('')
    if (+v.mcq > count('MCQ') || +v.tf > count('True/False')) return setError('Not enough questions in this course.')
    if (+v.mcq + +v.tf === 0) return setError('Choose at least one question.')
    if (new Date(v.date).getTime() <= Date.now()) return setError('Choose a future date and time.')
    setPreview(pick())
  }
  async function publish() {
    setBusy(true); setError('')
    try {
      await api('portal/exams', 'POST', { courseID: +v.course, examDate: v.date, duration: +v.duration, questionIds: preview!.map(q => +q.id) })
      await onSaved(); onClose()
    } catch (x) { setError(message(x)) } finally { setBusy(false) }
  }
  const input = (key: 'date' | 'duration' | 'mcq' | 'tf', label: string, type = 'number') =>
    <Field label={label}><input className={control} type={type} min={key === 'duration' ? 1 : 0} required value={v[key]} onChange={e => setV({ ...v, [key]: e.target.value })} /></Field>
  return <Modal title={preview ? 'Preview exam' : 'Create exam'} onClose={() => { if (!busy) onClose() }}>
    {!preview ? <form className="grid gap-4" onSubmit={next}>
      <Field label="Course"><Select placeholder="Select course" required items={data.courses.filter(c => scope.includes(c.id)).map(c => ({ value: c.id, label: c.name }))} value={v.course} onChange={e => setV({ ...v, course: e.target.value })} /></Field>
      {input('date', 'Date and time', 'datetime-local')}{input('duration', 'Duration (minutes)')}
      {input('mcq', `MCQ questions (${count('MCQ')} available)`)}{input('tf', `True/False questions (${count('True/False')} available)`)}
      {error && <p role="alert" className="text-brand">{error}</p>}
      <Button type="submit" kind="primary">Preview exam</Button>
    </form> : <div className="grid gap-4">
      <p className="text-muted">{new Date(v.date).toLocaleString()}, {v.duration} minutes, {preview.reduce((sum, q) => sum + (q.mark ?? 0), 0)} marks</p>
      <ol className="grid list-decimal gap-3 pl-5">{preview.map(q => <li key={q.id}><p className="font-semibold text-ink">{q.text}</p>
        <ul>{q.options.map((o, i) => <li key={i} className={i === q.correct ? 'font-semibold text-ink' : 'text-muted'}>{o}{i === q.correct && ' (correct)'}</li>)}</ul></li>)}</ol>
      {error && <p role="alert" className="text-brand">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2"><Button disabled={busy} onClick={() => setPreview(null)}>Back</Button><Button disabled={busy} onClick={() => setPreview(pick())}>Shuffle questions</Button><Button kind="primary" disabled={busy} onClick={publish}>Create exam</Button></div>
    </div>}
  </Modal>
}
