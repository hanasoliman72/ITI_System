import { Badge } from '../../components/ui'

export function StatusBadge({ value, min }: { value: number; min?: number }) {
  if (min == null) return null
  return <Badge tone={value >= min ? 'green' : 'rose'}>{value >= min ? 'Success' : 'Failed'}</Badge>
}