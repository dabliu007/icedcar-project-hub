import { Button } from '@/components/ui/button'

type ReviewRow = { label: string; value: string; onEdit: () => void }

export function ReviewBox({ rows }: { rows: ReviewRow[] }) {
  return (
    <dl className="divide-y divide-border rounded-md bg-card px-5 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex items-start gap-3 py-3">
          <dt className="w-20 shrink-0 text-muted-foreground">{row.label}</dt>
          <dd className="min-w-0 flex-1 break-words text-foreground">{row.value}</dd>
          <dd>
            <Button variant="link"
              type="button"
              onClick={row.onEdit}
              className="h-auto p-0 text-xs font-medium"
              aria-label={`Alterar ${row.label.toLowerCase()}`}
            >
              Alterar
            </Button>
          </dd>
        </div>
      ))}
    </dl>
  )
}
