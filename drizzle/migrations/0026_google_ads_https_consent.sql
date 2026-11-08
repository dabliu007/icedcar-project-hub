CREATE TABLE public.store_ad_consent (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token_hash text NOT NULL UNIQUE,
 country text NOT NULL DEFAULT 'XX', allowed boolean NOT NULL DEFAULT false,
 explicit_choice boolean NOT NULL DEFAULT false, notice_version text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.store_ad_consent TO service_role;
ALTER TABLE public.store_ad_consent ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.store_ad_consent_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), consent_id uuid NOT NULL REFERENCES public.store_ad_consent(id),
 allowed boolean NOT NULL, explicit_choice boolean NOT NULL, country text NOT NULL,
 notice_version text NOT NULL, notice jsonb NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.store_ad_consent_events TO service_role;
ALTER TABLE public.store_ad_consent_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_orders ADD COLUMN ad_consent_id uuid REFERENCES public.store_ad_consent(id);
ALTER TABLE public.store_orders ADD COLUMN ad_conversion_permission jsonb;
CREATE OR REPLACE FUNCTION public.record_store_ad_choice(p_hash text, p_country text, p_allowed boolean, p_explicit boolean, p_version text, p_notice jsonb)
RETURNS public.store_ad_consent LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.store_ad_consent;
BEGIN
 INSERT INTO public.store_ad_consent(token_hash,country,allowed,explicit_choice,notice_version)
 VALUES(p_hash,p_country,p_allowed,p_explicit,p_version)
 ON CONFLICT(token_hash) DO UPDATE SET country=EXCLUDED.country,allowed=EXCLUDED.allowed,explicit_choice=EXCLUDED.explicit_choice,notice_version=EXCLUDED.notice_version,updated_at=now()
 RETURNING * INTO c;
 INSERT INTO public.store_ad_consent_events(consent_id,allowed,explicit_choice,country,notice_version,notice) VALUES(c.id,c.allowed,c.explicit_choice,c.country,c.notice_version,p_notice);
 RETURN c;
END $$;
REVOKE ALL ON FUNCTION public.record_store_ad_choice(text,text,boolean,boolean,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_store_ad_choice(text,text,boolean,boolean,text,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.capture_order_ad_permission() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE c public.store_ad_consent;
BEGIN
 IF NEW.status='paid' AND OLD.status IS DISTINCT FROM 'paid' AND NEW.ad_conversion_permission IS NULL THEN
 SELECT * INTO c FROM public.store_ad_consent WHERE id=NEW.ad_consent_id;
 NEW.ad_conversion_permission=jsonb_build_object('allowed',coalesce(c.allowed,false),'explicit',coalesce(c.explicit_choice,false),'country',coalesce(c.country,'XX'),'notice_version',c.notice_version,'recorded_at',now());
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER store_order_ad_permission BEFORE UPDATE OF status ON public.store_orders FOR EACH ROW EXECUTE FUNCTION public.capture_order_ad_permission();