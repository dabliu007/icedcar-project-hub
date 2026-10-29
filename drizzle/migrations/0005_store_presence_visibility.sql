ALTER TABLE public.store_sessions ADD COLUMN is_visible boolean NOT NULL DEFAULT true;
COMMENT ON COLUMN public.store_sessions.is_visible IS 'False when the storefront tab is hidden or closed; last_seen remains the real last activity time.';
CREATE INDEX IF NOT EXISTS store_sessions_live_seen_idx ON public.store_sessions (last_seen DESC) WHERE is_visible = true;