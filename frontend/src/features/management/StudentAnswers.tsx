import { useEffect, useState } from 'react'
import { api, message } from '../../api/client'
import { Icon } from '../../components/icons'
import { card, Button, Badge, Empty } from '../../components/ui'
import { Title } from '../../components/layout'

type Row = { studentFullName: string; examMark: number | null; examTotalMark: number; questionId: number; questionText: string
  questionMark: number; studentAnswer: string | null; correctAnswer: string; isCorrect: boolean | null; markEarned: number | null }

export function StudentAnswers({ examId, studentId }: { examId: string; studentId: string }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api<Row[]>(`portal/exams/${examId}/students/${studentId}/answers`).then(setRows).catch(x => setError(message(x)))
  }, [examId, studentId])
  const first = rows?.[0]
  return <>
    <Button kind="ghost" className="mb-3 px-0" onClick={() => { window.location.hash = window.location.hash.replace(/-\d+$/, '') }}><Icon name="back" size={17} /> Back to results</Button>
    {error ? <p role="alert" className="text-brand">{error}</p>
      : !rows ? <p className="text-muted">Loading…</p>
      : !first ? <div className={card}><Empty text="No answers found." /></div>
      : <>
        <Title title={first.studentFullName} sub={`Score ${first.examMark ?? 0} / ${first.examTotalMark}`} />
        <ol className="grid gap-3">{rows.map((q, i) => <li key={q.questionId} className={`${card} p-4 sm:p-5`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="font-semibold text-ink">{i + 1}. {q.questionText}</p>
            <Badge tone={q.isCorrect ? 'green' : 'rose'}>{q.isCorrect ? 'Correct' : q.studentAnswer ? 'Wrong' : 'Not answered'} · {q.markEarned ?? 0}/{q.questionMark}</Badge>
          </div>
          <p className="mt-2">Student’s answer: <strong className="text-ink">{q.studentAnswer ?? '—'}</strong></p>
          {!q.isCorrect && <p className="mt-1 text-muted">Correct answer: {q.correctAnswer}</p>}
        </li>)}</ol>
      </>}
  </>
}
