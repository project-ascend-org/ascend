-- Custom access token hook: adds the user's role to their sign-in token as
-- the user_role claim, so the app can route by role without a database query
-- on every request. A user without a profile gets no user_role claim.
--
-- Supabase Auth runs the hook as supabase_auth_admin. The function is
-- security invoker, so that role gets exactly the access the hook needs:
-- the profile_id and role columns of profiles, through its own policy.
-- Switched on in the dashboard: Authentication > Auth Hooks.

create function private.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  claims jsonb := (event -> 'claims') - 'user_role';
  user_role text;
begin
  select p.role into user_role
  from public.profiles p
  where p.profile_id = (event ->> 'user_id')::uuid;

  if user_role is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

revoke all on function private.custom_access_token_hook(jsonb)
from public, anon, authenticated, service_role;

grant usage on schema private to supabase_auth_admin;
grant execute on function private.custom_access_token_hook(jsonb)
to supabase_auth_admin;

grant select (profile_id, role) on public.profiles to supabase_auth_admin;

create policy "auth server reads roles" on public.profiles
  for select to supabase_auth_admin
  using (true);
