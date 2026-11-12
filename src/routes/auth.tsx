import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { lovable } from '@/integrations/lovable'
import '@lovable.dev/cloud-auth-js/styles.css'
import { Button } from '@/components/ui/button'
import { LockKeyhole } from 'lucide-react'
import { isAdminAllowedHere } from '@/lib/admin-access'
import { useServerFn } from '@tanstack/react-start'
import { checkAdminAccess } from '@/lib/admin.functions'
const title = 'Acesso administrativo | IcedCar'
const description = 'Acesso seguro ao painel administrativo da IcedCar.'
export const Route = createFileRoute('/auth')({ head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex,nofollow' }] }), component: AuthPage })
function AuthPage() {
  const navigate = useNavigate()
  const [preview, setPreview] = useState(false)
  const check = useServerFn(checkAdminAccess)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    void isAdminAllowedHere().then((allowedHost) => {
      setPreview(allowedHost)
      if (!allowedHost) return
      void supabase.auth.getUser().then(async ({ data }) => {
        if (data.user && (await check().then(r => r.ok, () => false))) void navigate({ to: '/admin' })
        else if (data.user) setMessage('Aqui você não entra, fraco.')
      })
    })
  }, [navigate, check])
  async function social() {
    setBusy(true); setMessage('')
    try {
      if (!(await isAdminAllowedHere())) return
      const result = await lovable.auth.signInWithOAuth('lovable', { redirect_uri: `${window.location.origin}/auth` })
      if (result.error) throw result.error
      if (!result.redirected) await navigate({ to: '/admin' })
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Não foi possível entrar.') }
    finally { setBusy(false) }
  }
  return <main className="admin-theme flex min-h-dvh items-center justify-center bg-background px-5 text-foreground"><div className="w-full max-w-sm py-16"><img src="/brand/icedcar-logo.svg" alt="IcedCar" className="mb-10 h-10" /><LockKeyhole className="mb-4 size-7 text-primary" /><h1 className="text-2xl font-bold">Painel administrativo</h1><p className="mt-2 text-sm text-muted-foreground">Aqui você não entra, fraco.</p>{message && <p role="status" className="mt-4 text-sm">{message}</p>}{preview && <Button disabled={busy} onClick={social} className="lovable-auth-button mt-6 w-full">Sign in with Lovable</Button>}<Link to="/" className="mt-5 block text-center text-xs text-muted-foreground">Voltar para a loja</Link></div></main>
}