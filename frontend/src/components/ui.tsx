import type * as React from 'react'
import { Icon } from './icons'
import { type Option } from '../features/management/Management'
import { useEffect, useRef, type ReactNode, type ComponentPropsWithRef } from 'react'

export const control = 'min-h-11 w-full rounded-lg border border-line bg-white px-3 py-2 text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand'

export const card = 'rounded-xl border border-line bg-white shadow-[0_2px_4px_#172b4d05]'

export function Button({ children, kind = 'secondary', className = '', type = 'button', ...props }: ComponentPropsWithRef<'button'> & { kind?: 'primary' | 'secondary' | 'ghost'; children: ReactNode }) {
  return <button type={type} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${kind === 'primary' ? 'bg-brand text-white hover:bg-[#a51f25]' : kind === 'ghost' ? 'text-muted hover:bg-canvas hover:text-ink' : 'border border-line bg-white text-ink hover:bg-canvas'} ${className}`} {...props}>{children}</button>
}

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'green' | 'rose' | 'blue' | 'slate' | 'orange' }) {
  const tones = { green: 'bg-[#e8f6ee] text-[#176044]', rose: 'bg-[#fcecee] text-[#a4212c]', blue: 'bg-[#eef2ff] text-[#3d50a0]', slate: 'bg-[#eef1f5] text-[#42546e]', orange: 'bg-[#fff3df] text-[#814b05]' }
  return <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 font-semibold text-ink"><span>{label}</span>{children}</label>
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current; const previous = document.activeElement as HTMLElement | null
    dialog?.showModal()
    return () => { dialog?.close(); previous?.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={e => { e.preventDefault(); onClose() }} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-auto rounded-2xl border border-line bg-white p-0 text-copy shadow-xl backdrop:bg-[#172b4d70]">
    <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-3 sm:px-6"><h2 id="modal-title" className="text-lg font-bold text-ink">{title}</h2><Button kind="ghost" aria-label="Close dialog" onClick={onClose}><Icon name="close" /></Button></div>
    <div className="p-5 sm:p-6">{children}</div>
  </dialog>
}

export function Empty({ text = 'No records match your search.' }: { text?: string }) {
  return <div className="px-5 py-10 text-center text-muted"><span className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-canvas"><Icon name="search" /></span>{text}</div>
}

export function Table({ headers, rows, empty }: { headers: string[]; rows: { id: string; cells: ReactNode[] }[]; empty?: string }) {
  if (!rows.length) return <Empty text={empty} />
  return <table className="block w-full text-left text-sm sm:table"><thead className="sr-only sm:not-sr-only sm:table-header-group"><tr className="border-y border-line bg-[#f8fafc]">{headers.map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold text-muted first:pl-5 last:pr-5">{h}</th>)}</tr></thead><tbody className="block divide-y divide-line sm:table-row-group">{rows.map(r => <tr key={r.id} className="grid gap-2 px-4 py-3 hover:bg-[#fcfdff] sm:table-row sm:p-0">{r.cells.map((c, i) => <td key={i} className="flex min-w-0 items-center justify-between gap-2 break-words sm:table-cell sm:px-4 sm:py-3 sm:first:pl-5 sm:last:pr-5"><span aria-hidden="true" className="shrink-0 font-medium text-muted sm:hidden">{headers[i]}</span><div className="min-w-0 text-right sm:text-left">{c}</div></td>)}</tr>)}</tbody></table>
}

export function Select({ items, placeholder, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { items: Option[]; placeholder: string }) {
  return <select className={control} {...props}><option value="">{placeholder}</option>{items.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
}
