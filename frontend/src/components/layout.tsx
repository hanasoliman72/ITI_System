import { Icon } from './icons'
import { card, Button } from './ui'

export const colorSets = [
  'bg-[#edf2ff] text-[#3553a3]', 'bg-[#fff2e3] text-[#92500e]', 'bg-[#e8f6ef] text-[#146047]', 'bg-[#f2edfc] text-[#64449a]',
]

export function Title({ title, sub }: { title: string; sub: string }) {
  return <div className="mb-5"><h1 className="text-[28px] leading-tight font-extrabold tracking-[-.035em] text-ink sm:text-[32px]">{title}</h1><p className="mt-1.5 text-muted">{sub}</p></div>
}

export function Stats({ items }: { items: { title: string; value: string | number; icon: string; note: string }[] }) {
  return <div className={`grid grid-cols-1 gap-3 xl:gap-4 ${items.length === 3 ? 'md:grid-cols-3' : 'min-[450px]:grid-cols-2 xl:grid-cols-4'}`}>{items.map((v, i) => <div key={v.title} className={`${card} p-4 sm:p-[18px]`}><div className="flex items-center gap-3"><div className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] ${colorSets[i % colorSets.length]}`}><Icon name={v.icon} size={19} /></div><span className="font-medium text-muted">{v.title}</span></div><div className="mt-3 text-[29px] leading-none font-extrabold tracking-tight text-ink">{v.value}</div><p className="mt-2 text-muted">{v.note}</p></div>)}</div>
}

export function SectionHead({ title, sub, action, onClick }: { title: string; sub?: string; action?: string; onClick?: () => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-3.5"><div><h2 className="text-[17px] font-bold tracking-tight text-ink">{title}</h2>{sub && <p className="mt-0.5 text-muted">{sub}</p>}</div>{action && <Button kind="ghost" onClick={onClick} className="px-0 text-brand hover:text-brand">{action}<Icon name="arrow" size={16} /></Button>}</div>
}

export function CourseMark({ index, name, code }: { index: number; name: string; code: string }) {
  return <div className="flex min-w-0 items-center gap-2.5 text-left"><span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${colorSets[index % colorSets.length]}`}><Icon name={['layers', 'book', 'file', 'building'][index % 4]} size={17} /></span><span className="min-w-0"><span className="block font-semibold text-ink">{name}</span>{code && <span className="mt-0.5 block text-muted">{code}</span>}</span></div>
}
