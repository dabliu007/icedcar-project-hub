import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Stars({ className }: { className?: string }) {
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn('size-4 fill-star text-star', className)} />
      ))}
    </div>
  )
}
