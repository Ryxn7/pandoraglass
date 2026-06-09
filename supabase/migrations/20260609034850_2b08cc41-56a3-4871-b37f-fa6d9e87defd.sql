
-- Orders: remove public INSERT; only server-side (service role) can create orders
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

-- Quote requests: remove public INSERT; only server-side (service role) can submit
DROP POLICY IF EXISTS "Anyone create quote" ON public.quote_requests;

-- Defense-in-depth: restrictive policy on user_roles so non-admins can never insert/update/delete role rows
CREATE POLICY "Only admins can write roles"
  ON public.user_roles
  AS RESTRICTIVE
  FOR ALL
  TO authenticated, anon
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
