import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/atoms/card'

interface StatsSummaryProps {
  /** Indicadores del período */
  items: { label: string; value: number }[]
}

export function StatsSummary({ items }: StatsSummaryProps) {
  return (
    <dl className="grid grid-cols-3 gap-3">
      {items.map((item) => (
        <Card key={item.label} className="text-center">
          <CardHeader><CardTitle className="text-xs text-muted-foreground"><dt>{item.label}</dt></CardTitle></CardHeader>
          <CardContent><dd className="text-3xl font-extrabold tabular-nums">{item.value}</dd></CardContent>
        </Card>
      ))}
    </dl>
  )
}
