type ReviewRow = { label: string; value: string; onEdit: () => void }

export function ReviewBox({ rows }: { rows: ReviewRow[] }) {
  return (
    <dl className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 px-4 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex items-start gap-3 py-3">
          <dt className="w-20 shrink-0 text-neutral-500">{row.label}</dt>
          <dd className="min-w-0 flex-1 break-words text-ink">{row.value}</dd>
          <dd>
            <button
              type="button"
              onClick={row.onEdit}
              className="text-xs font-medium text-cta underline-offset-2 hover:underline"
              aria-label={`Alterar ${row.label.toLowerCase()}`}
            >
              Alterar
            </button>
          </dd>
        </div>
      ))}
    </dl>
  )
}
