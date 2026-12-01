import Image from '@/lib/shims/image'
import { Snowflake } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ChristmasLogo({
  white = false,
  priority = false,
  className,
  imageClassName,
}: {
  white?: boolean
  priority?: boolean
  className?: string
  imageClassName?: string
}) {
  return (
    <span className={cn('relative inline-flex', className)}>
      <Image
        src={white ? '/brand/icedcar-logo-white.svg' : '/brand/icedcar-logo.svg'}
        alt="IcedCar"
        width={150}
        height={50}
        priority={priority}
        className={imageClassName}
      />
      <svg
        viewBox="0 0 64 52"
        aria-hidden="true"
        className="absolute -top-3 -right-2 w-8 rotate-12 drop-shadow-sm"
      >
        <path
          d="M10 36C14 18 29 6 49 8c-7 6-8 14-3 23l7 7H10Z"
          className="fill-christmas-red"
        />
        <circle cx="51" cy="9" r="7" className="fill-christmas-snow stroke-christmas-gold/50" strokeWidth="1.2" />
        <rect x="7" y="34" width="49" height="12" rx="6" className="fill-christmas-snow stroke-christmas-gold/50" strokeWidth="1.2" />
        <path d="M13 39h36" className="stroke-christmas-gold/45" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function ChristmasSnow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden text-christmas-snow/85"
    >
      {Array.from({ length: 20 }, (_, index) => {
        const size = 10 + (index % 3) * 4
        return (
          <Snowflake
            key={index}
            className="christmas-snowflake"
            style={{
              left: `${(index * 43) % 100}%`,
              width: size,
              height: size,
              animationDuration: `${8 + (index % 6) * 1.4}s`,
              animationDelay: `${-(index * 0.73)}s`,
            }}
          />
        )
      })}
    </div>
  )
}
