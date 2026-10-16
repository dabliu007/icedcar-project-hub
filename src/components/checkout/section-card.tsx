export function SectionCard({
  number,
  title,
  subtitle,
  id,
  children,
}: {
  number: number
  title: string
  subtitle: string
  id: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-checkout-dark text-sm font-bold text-checkout-dark-foreground">
          {number}
        </span>
        <div className="min-w-0">
          <h2 id={id} className="text-lg font-bold leading-tight text-foreground">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}
