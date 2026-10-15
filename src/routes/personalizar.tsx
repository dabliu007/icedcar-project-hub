import { createFileRoute, redirect } from '@tanstack/react-router'

// A personalização agora vive na home; /personalizar só redireciona para não quebrar links antigos.
export const Route = createFileRoute('/personalizar')({
  beforeLoad: () => {
    throw redirect({ to: '/', replace: true })
  },
})
