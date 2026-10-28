CREATE TABLE public.cooler_preview_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id TEXT NOT NULL UNIQUE,
  car TEXT NOT NULL,
  color TEXT NOT NULL,
  view TEXT NOT NULL,
  plate TEXT NOT NULL DEFAULT '',
  image_path TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.cooler_preview_leads TO service_role;

ALTER TABLE public.cooler_preview_leads ENABLE ROW LEVEL SECURITY;

CREATE INDEX cooler_preview_leads_combo_idx
  ON public.cooler_preview_leads (car, color, view, plate);