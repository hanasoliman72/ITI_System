import { message } from '../../api/client'
import { card, Button } from '../../components/ui'
import { Title } from '../../components/layout'
import { Password } from './Auth'
import { validPassword } from '../../types'
import { useState } from 'react'

export function ChangePassword({ save, back }: { save: (current: string, next: string) => Promise<void>; back: () => void }) {
  const [old, setOld] = useState(''), [next, setNext] = useState(''), [repeat, setRepeat] = useState(''), [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return <><Title title="Change Password" sub="Update the password for your account." /><form className={`${card} grid max-w-xl gap-4 p-5 sm:p-6`} onSubmit={async e => {
    e.preventDefault()
    if (!validPassword(next)) setError('Use at least 8 characters, including a letter and a number.')
    else if (next !== repeat) setError('The passwords do not match.')
    else if (old === next) setError('Choose a different password.')
    else {
      setBusy(true); setError('')
      try { await save(old, next) }
      catch (x) { setError(message(x)) } finally { setBusy(false) }
    }
  }}><Password label="Current password" value={old} onChange={setOld} autoComplete="current-password" /><Password label="New password" value={next} onChange={setNext} autoComplete="new-password" /><Password label="Confirm password" value={repeat} onChange={setRepeat} autoComplete="new-password" />{error && <p role="alert" className="text-brand">{error}</p>}<div className="flex flex-wrap gap-2"><Button kind="primary" type="submit" disabled={busy}>Update password</Button><Button disabled={busy} onClick={back}>Cancel</Button></div></form></>
}
