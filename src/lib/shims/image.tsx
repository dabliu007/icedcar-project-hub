import type { ImgHTMLAttributes } from 'react'

// Drop-in replacement for the Next.js <Image> used by the imported store.
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string
  fill?: boolean
  priority?: boolean
  quality?: number
  placeholder?: string
  blurDataURL?: string
  unoptimized?: boolean
}

export default function Image({ fill, priority, quality, placeholder, blurDataURL, unoptimized, style, loading, ...rest }: Props) {
  return (
    <img
      {...rest}
      loading={priority ? 'eager' : (loading ?? 'lazy')}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...style } : style}
    />
  )
}
