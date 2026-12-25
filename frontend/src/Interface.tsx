import { useEffect, useRef, type ComponentPropsWithRef, type ReactNode } from 'react'

const glyphs: Record<string, ReactNode> = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  book: <><path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1 0-4h14M8 7h8m-8 4h6"/></>,
  file: <><path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h6"/></>,
  chart: <><path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/></>,
  user: <><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v2"/></>,
  logout: <path d="M10 5H4v14h6m4-11 4 4-4 4m-6-4h12"/>,
  panel: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></>,
  down: <path d="m6 9 6 6 6-6"/>,
  right: <path d="m9 6 6 6-6 6"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  trend: <path d="m3 17 6-6 4 4 7-8m-5 0h5v5"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>,
  question: <><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.2c-1.2.8-2 1.2-2 2.8m0 3h.01"/></>,
  building: <path d="M3 21h18M5 21V9h14v12M3 9l9-6 9 6M9 12v6m6-6v6"/>,
  link: <path d="m10 13 4-4m-6 7-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 0 1-1a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></>,
  edit: <path d="m4 20 4-.8L20 7l-3-3L5 16l-1 4Zm11-14 3 3"/>,
  trash: <path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  eye: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
  hidden: <path d="m3 3 18 18M10 6c7-1 12 6 12 6s-1 2-4 4M6 7c-3 2-4 5-4 5s4 6 10 6c1 0 2-.2 3-.5"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  flag: <path d="M5 21V4m0 1c5-5 9 4 14 0v10c-5 4-9-5-14 0"/>,
}
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">{glyphs[name] ?? glyphs.file}</svg>
}
export const control = 'min-h-11 w-full rounded-lg border border-line bg-white px-3 py-2 text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand'
export const card = 'rounded-xl border border-line bg-white shadow-[0_2px_4px_#172b4d05]'
export function Button({ children, kind = 'secondary', className = '', type = 'button', ...props }: ComponentPropsWithRef<'button'> & { kind?: 'primary' | 'secondary' | 'ghost'; children: ReactNode }) {
  return <button type={type} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${kind === 'primary' ? 'bg-brand text-white hover:bg-[#a51f25]' : kind === 'ghost' ? 'text-muted hover:bg-canvas hover:text-ink' : 'border border-line bg-white text-ink hover:bg-canvas'} ${className}`} {...props}>{children}</button>
}
export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'green' | 'rose' | 'blue' | 'slate' | 'orange' }) {
  const tones = { green: 'bg-[#e8f6ee] text-[#176044]', rose: 'bg-[#fcecee] text-[#a4212c]', blue: 'bg-[#eef2ff] text-[#3d50a0]', slate: 'bg-[#eef1f5] text-[#42546e]', orange: 'bg-[#fff3df] text-[#814b05]' }
  return <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>
}
export function Logo({ mini = false }: { mini?: boolean }) {
  return <div className="flex min-w-0 items-center gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand text-lg font-extrabold tracking-[-.09em] text-white">ITI</div>{!mini && <div><div className="text-[17px] leading-tight font-extrabold tracking-tight text-ink">ITI System</div><div className="mt-0.5 text-sm leading-tight text-muted">Academic Portal</div></div>}</div>
}
export function Avatar({ name, size = 'size-9' }: { name: string; size?: string }) {
  return <div aria-hidden="true" className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-[#f9e8e9] font-bold text-[#9d2732]`}>{name.replace(/^(Dr\.|Eng\.) /, '').split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase()}</div>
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
export function CampusArt() {
  return <svg aria-hidden="true" viewBox="0 0 420 235" className="h-full w-full" fill="none">
    <defs><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#d89094"/></pattern><linearGradient id="campusRoof" x1="130" y1="90" x2="345" y2="160" gradientUnits="userSpaceOnUse"><stop stopColor="#f6c7c9"/><stop offset="1" stopColor="#eca1a8"/></linearGradient></defs>
    <circle cx="257" cy="113" r="101" fill="#f8dfe1"/><circle cx="257" cy="113" r="113" stroke="#efc4c7" strokeDasharray="4 6"/>
    <path d="M316 40h75v70h-75zM59 115h66v64H59z" fill="url(#dots)" opacity=".65"/>
    <path d="M65 84h14m-7-7v14M373 115h16m-8-8v16M330 29h12m-6-6v12M116 40h10m-5-5v10" stroke="#cc777d" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="m61 184 160-57 155 44-136 52z" fill="#f3c8cc" opacity=".6"/>
    <path d="m74 178 156-57 140 43-136 55z" fill="#fff2f2" stroke="#d7979b" strokeWidth="1.3"/>
    <path d="m74 178 160 41 136-55v7l-136 55-160-41z" fill="#efb8bd" stroke="#d7979b" strokeWidth="1.3"/>
    <path d="M146 113v63l89 24v-63z" fill="#f9dbdc" stroke="#c97980" strokeWidth="1.4"/>
    <path d="m235 137 78-29v60l-78 32z" fill="#efadb4" stroke="#c97980" strokeWidth="1.4"/>
    <path d="m131 113 84-36 113 31-92 35z" fill="url(#campusRoof)" stroke="#c97980" strokeWidth="1.5"/>
    <path d="m131 113 105 30 92-35v7l-92 35-105-30z" fill="#f3bfc2" stroke="#c97980" strokeWidth="1.4"/>
    <path d="m154 111 61-26 90 24-70 26z" fill="#fce4e5" stroke="#d28b90" strokeWidth="1.2"/>
    <path d="m166 138 13 4v15l-13-4zm23 6 13 4v15l-13-4zm23 6 13 4v15l-13-4z" fill="#fff3f2" stroke="#ce858a" strokeWidth="1.2"/>
    <path d="m164 162 14 4v13l-14-4zm25 7 13 4v15l-13-4zm23 6 13 4v15l-13-4z" fill="#eaa6ac" stroke="#ce858a" strokeWidth="1.2"/>
    <path d="m247 149 12-5v14l-12 5zm20-8 12-5v14l-12 5zm20-8 12-5v14l-12 5z" fill="#ffe7e8" stroke="#c97980" strokeWidth="1.2"/>
    <path d="m264 180 0-17 19-8v17m-26 13 33-13m-37 17 41-16" stroke="#b9626b" strokeWidth="1.5"/>
    <path d="m224 87 11-5 12 4v14l-12 5-11-3z" fill="#f3b8be" stroke="#c97980" strokeWidth="1.2"/>
    <path d="M235 84V50m0 1 29-10v15l-29 10" fill="#c95e69" stroke="#b95a63" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M120 172v-19m218 19v-21m-18 28v-15" stroke="#b97078" strokeWidth="1.5"/>
    <path d="M120 156c-15 0-14-9 0-24 14 15 15 24 0 24zm218-2c-15 0-14-9 0-24 14 15 15 24 0 24zm-18 14c-11 0-10-7 0-18 10 11 11 18 0 18z" fill="#f0b0b6" stroke="#c97980" strokeWidth="1.2"/>
    <path d="M111 176l14 4m211-5 9-4m-32 11 13-4" stroke="#d28b90" strokeLinecap="round"/>
  </svg>
}
