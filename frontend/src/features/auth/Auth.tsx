import { message } from '../../api/client'
import { Icon } from '../../components/icons'
import { control, card, Button, Field } from '../../components/ui'
import { Logo, CampusArt } from '../../components/brand'
import { Title } from '../../components/layout'
import { type Role } from '../../types'
import { useState, type FormEvent } from 'react'

export function Password({ label, value, onChange, autoComplete }: { label: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false)
  return <Field label={label}><span className="relative block"><input required type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} className={`${control} pr-12 font-normal`} autoComplete={autoComplete} maxLength={100} /><button type="button" aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={show} className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-lg text-muted" onClick={() => setShow(!show)}><Icon name={show ? 'hidden' : 'eye'} size={18} /></button></span></Field>
}

export function Auth({ signIn }: { signIn: (role: Role, email: string, password: string) => Promise<void> }) {
  const [role, setRole] = useState<Role>('Student')
  const [email, setEmail] = useState('')
  const [password, setPass] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true)
    try { await signIn(role, email.trim(), password) } catch (x) { setError(message(x)) } finally { setBusy(false) }
  }
  return <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
    <div className="mx-auto flex w-full max-w-[460px] flex-col justify-center gap-6 px-5 py-8 sm:px-8">
      <Logo />
      <div className={`${card} p-5 sm:p-7`}>
        <Title title="Sign in" sub="Sign in with the account provided by your administrator." />
        <form className="grid gap-4" onSubmit={submit}>
          <Field label="Sign in as"><select className={control} value={role} onChange={e => setRole(e.target.value as Role)}><option>Student</option><option>Instructor</option><option>Admin</option></select></Field>
          <Field label="Email address"><input type="email" className={control} autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></Field>
          <Password label="Password" value={password} onChange={setPass} autoComplete="current-password" />
          {error && <p role="alert" className="text-brand">{error}</p>}
          <Button kind="primary" type="submit" disabled={busy}>Sign in</Button>
        </form>
        <p className="mt-3 text-muted">Forgot your password? Ask your administrator to reset it.</p>
      </div>
    </div>
    <div className="hidden flex-col items-center justify-center bg-[#fbe6e7] p-10 text-center lg:flex"><div className="w-full max-w-xl"><CampusArt /></div><h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">Your academic workspace.</h2></div>
  </main>
}
