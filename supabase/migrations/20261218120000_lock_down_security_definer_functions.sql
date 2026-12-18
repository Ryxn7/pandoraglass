-- Security advisor lints 0028/0029: SECURITY DEFINER functions callable over /rest/v1/rpc.

-- has_role is used by RLS policies that run for anon and authenticated, so those roles
-- must keep EXECUTE. Move it to a schema the API does not expose instead. Policies point
-- at the function by OID, so they keep working without being recreated.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

ALTER FUNCTION public.has_role(uuid, public.app_role) SET SCHEMA private;
REVOKE EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO anon, authenticated, service_role;

-- handle_new_user only runs as the on_auth_user_created trigger; nobody needs to call it.
-- (Trigger functions are not permission-checked when the trigger fires.)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
