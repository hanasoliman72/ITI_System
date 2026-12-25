const key = 'iti-demo-credentials-v1'
type Credential = { salt: number[]; verifier: string }
const credentials: Record<string, Credential> = (() => {
  try { return JSON.parse(sessionStorage.getItem(key) ?? '{}') ?? {} } catch { return {} }
})()

export const validPassword = (password: string) => password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)

async function derive(password: string, salt: number[]) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(salt), iterations: 600_000 }, material, 256)
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('')
}

export async function saveDemoPassword(id: string, password: string) {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)))
  credentials[id] = { salt, verifier: await derive(password, salt) }
  persist()
}

export async function verifyDemoPassword(id: string, password: string, fallback?: string) {
  const stored = credentials[id]
  return stored ? await derive(password, stored.salt) === stored.verifier : password === fallback
}

export function removeDemoPassword(id: string) {
  delete credentials[id]
  persist()
}

function persist() {
  try { sessionStorage.setItem(key, JSON.stringify(credentials)) } catch { /* in-memory demo still works */ }
}
