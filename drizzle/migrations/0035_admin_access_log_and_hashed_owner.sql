CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles r JOIN auth.users u ON u.id=r.user_id WHERE r.user_id=_user_id AND r.role=_role AND encode(extensions.digest(lower(u.email),'sha256'),'hex')='6d9c5b0053eb301a231ec05702299ce5d07ac0131886b1a26ecda51469b4e2eb' AND u.email_confirmed_at IS NOT NULL AND u.raw_app_meta_data->>'provider'='custom:lovable') AND (_role <> 'admin' OR auth.uid()=_user_id); $$;
CREATE OR REPLACE FUNCTION public.assign_store_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN IF encode(extensions.digest(lower(NEW.email),'sha256'),'hex')='6d9c5b0053eb301a231ec05702299ce5d07ac0131886b1a26ecda51469b4e2eb' AND NEW.email_confirmed_at IS NOT NULL AND NEW.raw_app_meta_data->>'provider'='custom:lovable' THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT DO NOTHING; END IF; RETURN NEW; END; $$;
CREATE TABLE public.admin_access_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip text NOT NULL,
  user_agent text NOT NULL DEFAULT '',
  outcome text NOT NULL CHECK (outcome IN ('granted','denied')),
  reason text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  region text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  attempts integer NOT NULL DEFAULT 1,
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ip, user_agent, outcome)
);
GRANT ALL ON public.admin_access_log TO service_role;
ALTER TABLE public.admin_access_log ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.record_admin_access(p_ip text, p_ua text, p_outcome text, p_reason text, p_city text, p_region text, p_country text) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.admin_access_log(ip,user_agent,outcome,reason,city,region,country) VALUES (left(p_ip,64),left(p_ua,400),p_outcome,left(p_reason,120),left(p_city,80),left(p_region,80),left(p_country,8))
  ON CONFLICT (ip,user_agent,outcome) DO UPDATE SET attempts=admin_access_log.attempts+1, last_seen=now(), reason=EXCLUDED.reason, city=EXCLUDED.city, region=EXCLUDED.region, country=EXCLUDED.country;
$$;
REVOKE ALL ON FUNCTION public.record_admin_access(text,text,text,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_admin_access(text,text,text,text,text,text,text) TO service_role;