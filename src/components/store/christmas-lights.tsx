import { cn } from '@/lib/utils'

const bulbColors = ['bg-christmas-red', 'bg-christmas-gold', 'bg-christmas-snow', 'bg-christmas-green'] as const

export function ChristmasLights({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('christmas-lights', className)}>
      <div className="christmas-lights-track">
        {Array.from({ length: 24 }, (_, index) => (
          <span key={index} className={cn('christmas-light', bulbColors[index % bulbColors.length])} />
        ))}
      </div>
    </div>
  )
}
