import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { lovable } from '@/integrations/lovable'
import '@lovable.dev/cloud-auth-js/styles.css'
import { Button } from '@/components/ui/button'
import { LockKeyhole, ArrowRight } from 'lucide-react'
const title = 'Acesso administrativo | IcedCar'
const description = 'Acesso seguro ao painel administrativo da IcedCar.'
export const Route = createFileRoute('/auth')({ head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex,nofollow' }] }), component: AuthPage })
function AuthPage() {
  const navigate = useNavigate()
  const [signup, setSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => { if (data.user) void navigate({ to: '/admin' }) }) }, [navigate])
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      const result = signup ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } }) : await supabase.auth.signInWithPassword({ email, password })
      if (result.error) throw result.error
      if (result.data.session) await navigate({ to: '/admin' })
      else setMessage('Confira seu e-mail para confirmar a conta antes de entrar.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Não foi possível entrar.') }
    finally { setBusy(false) }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setMessage('')
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` })
      if (result.error) throw result.error
      if (!result.redirected) await navigate({ to: '/admin' })
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Não foi possível entrar.') }
    finally { setBusy(false) }
  }
  return <main className="admin-theme flex min-h-dvh items-center justify-center bg-background px-5 text-foreground"><div className="w-full max-w-sm py-16"><img src="/brand/icedcar-logo.svg" alt="IcedCar" className="mb-10 h-10" /><LockKeyhole className="mb-4 size-7 text-primary" /><h1 className="text-2xl font-bold">Painel administrativo</h1><p className="mt-2 text-sm text-muted-foreground">{signup ? 'Crie sua conta para solicitar acesso.' : 'Entre na sua conta.'}</p><form onSubmit={submit} className="mt-8 space-y-4"><label className="block text-sm">E-mail<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 h-11 w-full rounded-md border bg-card px-3" /></label><label className="block text-sm">Senha<input type="password" minLength={8} required autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className="mt-2 h-11 w-full rounded-md border bg-card px-3" /></label><Button type="submit" disabled={busy} className="h-11 w-full">{busy ? 'Aguarde…' : signup ? 'Criar conta' : 'Entrar'}<ArrowRight /></Button></form>{message && <p role="status" className="mt-4 text-sm">{message}</p>}<div className="my-6 text-center text-xs text-muted-foreground">ou</div><Button variant="outline" disabled={busy} onClick={() => social('google')} className="h-11 w-full">Continuar com Google</Button><Button disabled={busy} onClick={() => social('lovable')} className="lovable-auth-button mt-3 w-full">Continue with Lovable</Button><Button variant="link" className="mt-5 w-full" onClick={() => { setSignup(!signup); setMessage('') }}>{signup ? 'Já tenho uma conta' : 'Criar minha conta'}</Button><Link to="/" className="mt-5 block text-center text-xs text-muted-foreground">Voltar para a loja</Link></div></main>
}