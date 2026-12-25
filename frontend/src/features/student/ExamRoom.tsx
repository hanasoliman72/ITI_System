import { examEnd } from '../shared/academics'
import { message } from '../../api/client'
import { Icon } from '../../components/icons'
import { card, Button, Badge, Modal } from '../../components/ui'
import { type Exam } from '../../types'
import { useState, useEffect, useRef } from 'react'

export function ExamRoom({ exam, onSubmit }: { exam: Exam; onSubmit: (answers: Record<string, number>) => Promise<void> }) {
  const [failed, setFailed] = useState('')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [confirm, setConfirm] = useState(false)
  const [deadline] = useState(() => Math.min(Date.now() + exam.duration * 60_000, examEnd(exam)))
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
  const submitted = useRef(false)
  const latest = useRef(answers); latest.current = answers
  const submitRef = useRef(onSubmit); submitRef.current = onSubmit
  const submit = () => {
    if (submitted.current) return
    submitted.current = true
    setFailed('')
    submitRef.current(latest.current).catch(x => { submitted.current = false; setFailed(message(x)) })
  }
  const submitLatest = useRef(submit); submitLatest.current = submit
  useEffect(() => {
    const timer = window.setInterval(() => { const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); setSeconds(left); if (!left) submitLatest.current() }, 250)
    const warn = (e: BeforeUnloadEvent) => { if (!submitted.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => { window.clearInterval(timer); window.removeEventListener('beforeunload', warn) }
  }, [deadline])
  const q = exam.questions[index]
  const answered = Object.keys(answers).length
  return <main className="mx-auto grid max-w-5xl gap-5 p-4 sm:p-8">
    <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-5`}><div><p className="mb-1 font-semibold text-brand">ITI SYSTEM · EXAM IN PROGRESS</p><h1 className="text-xl font-bold text-ink">{exam.name}</h1></div><div role="timer" aria-label="Time remaining" className="flex items-center gap-2 rounded-lg bg-[#fcecee] px-3 py-2 font-bold text-brand tabular-nums"><Icon name="clock" />{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</div></div>
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
      <div className={`${card} p-5`}><div className="mb-5 flex flex-wrap items-center justify-between gap-2"><Badge tone="blue">{q.type}</Badge><span className="font-semibold text-muted">Question {index + 1} of {exam.questions.length}</span></div>
        <fieldset key={q.id} className="grid gap-3"><legend className="mb-4 text-xl font-bold text-ink">{q.text}</legend>{q.options.map((o, i) => <label key={i} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border p-3 ${answers[q.id] === i ? 'border-brand bg-[#fff5f5]' : 'border-line hover:bg-canvas'}`}><input name={q.id} type="radio" checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} className="accent-brand" />{o}</label>)}</fieldset>
        <div className="mt-5 flex justify-between gap-2"><Button disabled={!index} onClick={() => setIndex(index - 1)}><Icon name="back" size={16} /> Previous</Button>{index < exam.questions.length - 1 ? <Button onClick={() => setIndex(index + 1)}>Next <Icon name="arrow" size={16} /></Button> : <Button kind="primary" onClick={() => setConfirm(true)}>Submit exam</Button>}</div>
      </div>
      <div className={`${card} self-start p-5`}><h2 className="font-bold text-ink">Question navigator</h2><p className="mt-1 text-muted">{answered} of {exam.questions.length} answered</p><progress className="my-3 w-full accent-brand" max={exam.questions.length} value={answered} aria-label="Questions answered" /><div className="mb-4 grid grid-cols-4 gap-2">{exam.questions.map((item, i) => <Button key={item.id} kind={index === i ? 'primary' : 'secondary'} aria-label={`Question ${i + 1}${answers[item.id] !== undefined ? ', answered' : ''}`} aria-current={index === i ? 'step' : undefined} className={`px-0 ${index !== i && answers[item.id] !== undefined ? 'border-[#8cbea6] text-[#176044]' : ''}`} onClick={() => setIndex(i)}>{i + 1}</Button>)}</div><Button kind="primary" className="w-full" onClick={() => setConfirm(true)}>Submit exam</Button></div>
    </div>
    {failed && <div role="alert" className={`${card} flex items-center justify-between gap-3 p-4 text-brand`}>{failed}<Button onClick={submit}>Try again</Button></div>}
    {confirm && <Modal title="Submit this exam?" onClose={() => setConfirm(false)}><p className="mb-5">{answered === exam.questions.length ? 'All questions are answered.' : `${exam.questions.length - answered} question(s) are unanswered and will receive zero marks.`} You cannot change your answers after submitting.</p><div className="flex flex-wrap justify-end gap-2"><Button onClick={() => setConfirm(false)}>Keep working</Button><Button kind="primary" onClick={submit}>Confirm submission</Button></div></Modal>}
  </main>
}
