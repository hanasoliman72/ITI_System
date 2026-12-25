export async function api<T = any>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    method, credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  let data: any
  try { data = text ? JSON.parse(text) : undefined } catch { data = undefined }
  if (!res.ok) throw new Error(data?.error ?? data?.title ?? (res.status === 401 ? 'Sign-in failed or your session ended.' : res.status === 403 ? 'You do not have permission to do that.' : `Request failed (${res.status}).`))
  return data as T
}
export const message = (e: unknown) => e instanceof Error ? e.message : 'Something went wrong. Try again.'
