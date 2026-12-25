import { control, card, Button, Field } from '../../components/ui'
import { Avatar } from '../../components/brand'
import { Title } from '../../components/layout'
import { type Role, type Person, type ProfileValues, personName, type Data } from '../../types'
import { useState, type FormEvent } from 'react'

export function Profile({ person, role, data, onSave, onPassword }: { person: Person; role: Role; data: Data; onSave: (values: ProfileValues) => Promise<string | undefined>; onPassword: () => void }) {
  const [values, setValues] = useState({
    firstName: person.firstName, lastName: person.lastName, email: person.email,
    faculty: person.faculty ?? '', phone: person.phone ?? '', address: person.address ?? '',
    gender: person.gender ?? '', birthDate: person.birthDate ?? '',
  })
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  function update(key: keyof typeof values, value: string) { setValues(previous => ({ ...previous, [key]: value })); setSaved(false); setError('') }
  async function submit(e: FormEvent) {
    e.preventDefault()
    const firstName = values.firstName.trim(), lastName = values.lastName.trim(), email = values.email.trim().toLowerCase()
    if (!firstName || !lastName) { setError('Enter your first and last name.'); return }
    const changes: ProfileValues = { firstName, lastName, email }
    if (role === 'Student') {
      const phone = values.phone.trim()
      if (phone && (!/^\+?[\d(). -]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, '')))) { setError('Enter a phone number with 7 to 15 digits.'); return }
      Object.assign(changes, { faculty: values.faculty.trim(), phone, address: values.address.trim() })
    }
    const problem = await onSave(changes)
    setError(problem ?? ''); setSaved(!problem)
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
        </div>
        <Field label="Address"><textarea className={control} autoComplete="street-address" rows={2} maxLength={320} value={values.address} onChange={e => update('address', e.target.value)} /></Field>
      </fieldset>}
      {error && <p role="alert" className="text-brand">{error}</p>}
      {saved && <p role="status" className="text-ink">Profile saved.</p>}
      <div className="flex flex-wrap gap-2"><Button kind="primary" type="submit">Save profile</Button><Button onClick={onPassword}>Change password</Button></div>
    </form></div></>
}
