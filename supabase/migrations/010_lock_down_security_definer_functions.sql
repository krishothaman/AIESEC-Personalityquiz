-- These SECURITY DEFINER helpers were callable by anyone through the
-- Supabase RPC endpoint and had no fixed search_path. The backend reaches
-- the database as service_role, and the browser keys have no table access,
-- so nobody else needs to call them. The participant-code trigger keeps
-- working: a trigger's function does not need EXECUTE for the inserting role.

alter function public.assign_participant_code() set search_path = public, pg_temp;
alter function public.is_organiser(uuid) set search_path = public, pg_temp;
alter function public.owns_participant(uuid) set search_path = public, pg_temp;

revoke execute on function public.assign_participant_code() from public, anon, authenticated;
revoke execute on function public.is_organiser(uuid) from public, anon, authenticated;
revoke execute on function public.owns_participant(uuid) from public, anon, authenticated;

grant execute on function public.is_organiser(uuid) to service_role;
grant execute on function public.owns_participant(uuid) to service_role;
