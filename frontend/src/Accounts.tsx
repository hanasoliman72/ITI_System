import { login } from './api'
import { useState, type FormEvent } from 'react'
import { dateOffset, genders, personName, type Data, type Gender, type Person, type ProfileValues, type Role } from './academic'
import { Avatar, Button, CampusArt, Field, Icon, Logo, card, control } from './Interface'
import { validPassword } from './demo-credentials'
import { Title } from './Student'

export type Account = { role: Role; id: string }
export type AuthPage = 'Login' | 'Forgot Password'
export const demoPassword = 'Demo1234!'
export const demoRoles: Account[] = [{ role: 'Student', id: 's1' }, { role: 'Instructor', id: 'i1' }, { role: 'Admin', id: 'admin' }]
function Password({ label, value, onChange, autoComplete }: { label: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false)
  return <Field label={label}><span className="relative block"><input required type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} className={`${control} pr-12 font-normal`} autoComplete={autoComplete} maxLength={100} /><button type="button" aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={show} className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-lg text-muted" onClick={() => setShow(!show)}><Icon name={show ? 'hidden' : 'eye'} size={18} /></button></span></Field>
}
type AccountData = Person & Account
export function Auth({ page, setPage, accounts, verifyPassword, setPassword, signIn }: {
  page: AuthPage; setPage: (p: AuthPage) => void; accounts: AccountData[];
  verifyPassword: (id: string, value: string) => Promise<boolean>; setPassword: (id: string, value: string) => Promise<void>; signIn: (a: Account) => void
}) {
  const [loginRole, setLoginRole] = useState<Role>('Admin')
  const [email, setEmail] = useState('')
  const [password, setPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [reset, setReset] = useState<AccountData | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault(); setError('')
    const normalized = email.toLowerCase().trim()
    const found = accounts.find(a => a.email.toLowerCase() === normalized)
    if (page === 'Login') {
      setBusy(true)
      try {
        signIn(await login(loginRole, normalized, password))
      } catch (err) { setError((err as Error).message) } finally { setBusy(false) }
      return
    }
    if (page === 'Forgot Password') { setError('Ask your administrator to reset your password.'); return }
    if (page === 'Forgot Password' && !reset) {
      if (!found) { setError('No account in this demo matches that email.'); return }
      setReset(found); return
    }
    if (!validPassword(password)) { setError('Use at least 8 characters, including a letter and a number.'); return }
    if (password !== confirm) { setError('The passwords do not match.'); return }
    if (!reset) return
    setBusy(true)
    try {
      await setPassword(reset.id, password)
      setReset(null); setPass(''); setConfirm(''); setPage('Login'); setSuccess('Demo password reset. You can now sign in.')
    } catch { setError('Could not save the password. Try again.') } finally { setBusy(false) }
  }
  function navigate(next: AuthPage) { setReset(null); setPass(''); setConfirm(''); setError(''); setSuccess(''); setPage(next) }
  return <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
    <div className="mx-auto flex w-full max-w-[460px] flex-col justify-center gap-6 px-5 py-8 sm:px-8">
      <Logo />
      <div className={`${card} p-5 sm:p-7`}>
        <Title title={reset ? 'Reset Password' : page === 'Login' ? 'Sign in' : 'Forgot Password'} sub={page === 'Login' ? 'Sign in with the account provided by your administrator.' : reset ? 'Set a new password for your demo account.' : 'Enter your demo account email to continue.'} />
        <form className="grid gap-4" onSubmit={submit}>
          {page === 'Login' && <Field label="Sign in as"><select className={control} value={loginRole} onChange={e => setLoginRole(e.target.value as Role)}><option>Admin</option><option>Instructor</option><option>Student</option></select></Field>}
          {!reset && <Field label="Email address"><input type="email" className={control} autoComplete="email" required maxLength={120} value={email} onChange={e => setEmail(e.target.value)} /></Field>}
          {(page !== 'Forgot Password' || reset) && <Password label={page === 'Login' ? 'Password' : 'New password'} value={password} onChange={setPass} autoComplete={page === 'Login' ? 'current-password' : 'new-password'} />}
          {reset && <Password label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" />}
          {error && <p role="alert" className="text-brand">{error}</p>}
          {success && <p role="status" className="text-ink">{success}</p>}
          <Button kind="primary" type="submit" disabled={busy}>{page === 'Login' ? 'Sign in' : reset ? 'Save new password' : 'Continue to demo reset'}</Button>
        </form>
        <div className="mt-2">{page === 'Login' ? <Button kind="ghost" disabled={busy} className="px-0" onClick={() => navigate('Forgot Password')}>Forgot password?</Button> : <Button kind="ghost" disabled={busy} className="px-0" onClick={() => navigate('Login')}><Icon name="back" size={16} /> Back to sign in</Button>}</div>
      </div>
    </div>
    <div className="hidden flex-col items-center justify-center bg-[#fbe6e7] p-10 text-center lg:flex"><div className="w-full max-w-xl"><CampusArt /></div><h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">Your academic workspace.</h2><p className="mt-3 text-muted">Courses, exams, and academic records in one place.</p></div>
  </main>
}
export function Profile({ person, role, data, onSave, onPassword }: { person: Person; role: Role; data: Data; onSave: (values: ProfileValues) => string | undefined; onPassword: () => void }) {
  const [values, setValues] = useState({
    firstName: person.firstName, lastName: person.lastName, email: person.email,
    faculty: person.faculty ?? '', phone: person.phone ?? '', address: person.address ?? '',
    gender: person.gender ?? '', birthDate: person.birthDate ?? '',
  })
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  function update(key: keyof typeof values, value: string) { setValues(previous => ({ ...previous, [key]: value })); setSaved(false); setError('') }
  function submit(e: FormEvent) {
    e.preventDefault()
    const firstName = values.firstName.trim(), lastName = values.lastName.trim(), email = values.email.trim().toLowerCase()
    if (!firstName || !lastName) { setError('Enter your first and last name.'); return }
    const changes: ProfileValues = { firstName, lastName, email }
    if (role === 'Student') {
      const phone = values.phone.trim()
      if (phone && (!/^\+?[\d(). -]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, '')))) { setError('Enter a phone number with 7 to 15 digits.'); return }
      if (values.birthDate && (values.birthDate < '1900-01-01' || values.birthDate > dateOffset(0))) { setError('Enter a valid birth date that is not in the future.'); return }
      Object.assign(changes, { faculty: values.faculty.trim(), phone, address: values.address.trim(), gender: (values.gender || undefined) as Gender | undefined, birthDate: values.birthDate })
    }
    const message = onSave(changes)
    setError(message ?? ''); setSaved(!message)
  }
  return <><Title title="My Profile" sub="View and update your personal information." /><div className={`${card} max-w-2xl p-5 sm:p-6`}><div className="mb-5 flex items-center gap-4 border-b border-line pb-5"><Avatar name={personName(person)} size="size-14" /><div className="min-w-0"><h2 className="text-lg font-bold wrap-anywhere text-ink">{personName(person)}</h2><p className="text-muted">{role}{person.dept && ` · ${data.departments.find(d => d.id === person.dept)?.name} · ${data.branches.find(b => b.id === person.branch)?.name}`}</p></div></div>
    <form className="grid gap-4" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name"><input className={control} autoComplete="given-name" required maxLength={80} value={values.firstName} onChange={e => update('firstName', e.target.value)} /></Field>
        <Field label="Last name"><input className={control} autoComplete="family-name" required maxLength={80} value={values.lastName} onChange={e => update('lastName', e.target.value)} /></Field>
      </div>
      <Field label="Email address"><input type="email" className={control} autoComplete="email" required maxLength={120} value={values.email} onChange={e => update('email', e.target.value)} /></Field>
      {role === 'Student' && <fieldset className="grid min-w-0 gap-4 border-t border-line pt-4">
        <legend className="pr-2 font-bold text-ink">Student details</legend>
        <Field label="Faculty"><input className={control} maxLength={160} value={values.faculty} onChange={e => update('faculty', e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone"><input type="tel" className={control} autoComplete="tel" maxLength={30} value={values.phone} onChange={e => update('phone', e.target.value)} /></Field>
          <Field label="Birth date"><input type="date" className={`${control} min-w-0`} autoComplete="bday" min="1900-01-01" max={dateOffset(0)} value={values.birthDate} onChange={e => update('birthDate', e.target.value)} /></Field>
        </div>
        <Field label="Gender"><select className={control} value={values.gender} onChange={e => update('gender', e.target.value)}><option value="">Select gender</option>{genders.map(gender => <option key={gender}>{gender}</option>)}</select></Field>
        <Field label="Address"><textarea className={control} autoComplete="street-address" rows={2} maxLength={320} value={values.address} onChange={e => update('address', e.target.value)} /></Field>
      </fieldset>}
      {error && <p role="alert" className="text-brand">{error}</p>}
      {saved && <p role="status" className="text-ink">Profile saved.</p>}
      <div className="flex flex-wrap gap-2"><Button kind="primary" type="submit">Save profile</Button><Button onClick={onPassword}>Change password</Button></div>
    </form></div></>
}
export function ChangePassword({ verify, save, back }: { verify: (p: string) => Promise<boolean>; save: (p: string) => Promise<void>; back: () => void }) {
  const [old, setOld] = useState(''), [next, setNext] = useState(''), [repeat, setRepeat] = useState(''), [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return <><Title title="Change Password" sub="Update the password for your demo account." /><form className={`${card} grid max-w-xl gap-4 p-5 sm:p-6`} onSubmit={async e => {
    e.preventDefault()
    if (!validPassword(next)) setError('Use at least 8 characters, including a letter and a number.')
    else if (next !== repeat) setError('The passwords do not match.')
    else if (old === next) setError('Choose a different password.')
    else {
      setBusy(true); setError('')
      try { if (!await verify(old)) setError('Your current password is incorrect.'); else await save(next) }
      catch { setError('Could not update your password. Try again.') } finally { setBusy(false) }
    }
  }}><Password label="Current password" value={old} onChange={setOld} autoComplete="current-password" /><Password label="New password" value={next} onChange={setNext} autoComplete="new-password" /><Password label="Confirm password" value={repeat} onChange={setRepeat} autoComplete="new-password" />{error && <p role="alert" className="text-brand">{error}</p>}<div className="flex flex-wrap gap-2"><Button kind="primary" type="submit" disabled={busy}>Update password</Button><Button disabled={busy} onClick={back}>Cancel</Button></div></form></>
}
