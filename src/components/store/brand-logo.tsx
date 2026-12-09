import Image from '@/lib/shims/image'
import { cn } from '@/lib/utils'

/** Logo IcedCar (versão clara ou escura), sem enfeites sazonais. */
export function BrandLogo({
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
    </span>
  )
}
