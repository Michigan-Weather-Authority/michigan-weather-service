CREATE TABLE public.spotter_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  full_name text NOT NULL,
  skywarn_trained_on date NOT NULL,
  skywarn_cert_id text,
  years_experience integer NOT NULL DEFAULT 0,
  home_county text NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.spotter_applications TO authenticated;
GRANT ALL ON public.spotter_applications TO service_role;
ALTER TABLE public.spotter_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own application read" ON public.spotter_applications
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);

SELECT cron.schedule(
  'purge-expired-spotter-reports',
  '0 * * * *',
  $$
  DELETE FROM public.report_comments WHERE report_id IN (SELECT id FROM public.spotter_reports WHERE created_at < now() - interval '24 hours');
  DELETE FROM public.report_reactions WHERE report_id IN (SELECT id FROM public.spotter_reports WHERE created_at < now() - interval '24 hours');
  DELETE FROM public.spotter_reports WHERE created_at < now() - interval '24 hours';
  $$
);