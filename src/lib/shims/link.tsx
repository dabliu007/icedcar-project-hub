import { Link as RouterLink } from '@tanstack/react-router'
import type { AnchorHTMLAttributes } from 'react'

// Drop-in replacement for next/link: internal paths use the router, hashes/external use <a>.
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; scroll?: boolean }

export default function Link({ href, prefetch, scroll, ...rest }: Props) {
  if (!href.startsWith('/') || href.includes('#')) return <a href={href} {...rest} />
  return <RouterLink to={href as never} {...(rest as object)} />
}
