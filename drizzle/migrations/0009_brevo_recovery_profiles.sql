CREATE TABLE public.store_recovery_profiles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 session_id uuid NOT NULL UNIQUE,
 email text NOT NULL,
 customer_name text NOT NULL,
 phone text NOT NULL,
 consent boolean NOT NULL DEFAULT false,
 consent_at timestamptz,
 consent_version text NOT NULL DEFAULT 'recovery-v1',
 token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
 cart jsonb NOT NULL DEFAULT '[]'::jsonb,
 shipping_id text,
 pix jsonb,
 state text NOT NULL DEFAULT 'cart',
 updated_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
 synced_at timestamptz,
 sync_error text,
 synced_fingerprint text
);
GRANT SELECT ON public.store_recovery_profiles TO authenticated;
GRANT ALL ON public.store_recovery_profiles TO service_role;
ALTER TABLE public.store_recovery_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators read recovery profiles" ON public.store_recovery_profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX store_recovery_email_idx ON public.store_recovery_profiles (email);