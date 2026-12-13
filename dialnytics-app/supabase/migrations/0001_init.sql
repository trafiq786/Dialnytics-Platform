-- ============================================================================
-- Dialnytics — full schema (safe + idempotent). Run once in Supabase SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------- tables ----------
create table if not exists public.resellers (id uuid primary key default gen_random_uuid());
alter table public.resellers add column if not exists name text;
alter table public.resellers add column if not exists contact_name text;
alter table public.resellers add column if not exists email text;
alter table public.resellers add column if not exists commission_pct numeric(5,2) default 0;
alter table public.resellers add column if not exists status text default 'pending';
alter table public.resellers add column if not exists brand_color text;
alter table public.resellers add column if not exists created_at timestamptz default now();

create table if not exists public.customers (id uuid primary key default gen_random_uuid());
alter table public.customers add column if not exists reseller_id uuid references public.resellers(id) on delete set null;
alter table public.customers add column if not exists name text;
alter table public.customers add column if not exists email text;
alter table public.customers add column if not exists phone text;
alter table public.customers add column if not exists contact_name text;
alter table public.customers add column if not exists plan text;
alter table public.customers add column if not exists seat_limit integer;
alter table public.customers add column if not exists status text default 'pending';
alter table public.customers add column if not exists payment_status text default 'no_plan';
alter table public.customers add column if not exists renewal_date date;
alter table public.customers add column if not exists balance numeric(12,2) default 0;
alter table public.customers add column if not exists connexcs_customer_id text;
alter table public.customers add column if not exists brand_color text;
alter table public.customers add column if not exists signup_source text;
alter table public.customers add column if not exists reviewed_at timestamptz;
alter table public.customers add column if not exists reviewed_by uuid;
alter table public.customers add column if not exists created_at timestamptz default now();

create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade);
alter table public.profiles add column if not exists role text default 'agent';
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.profiles add column if not exists reseller_id uuid references public.resellers(id) on delete set null;
alter table public.profiles add column if not exists created_at timestamptz default now();

create table if not exists public.carriers (id uuid primary key default gen_random_uuid());
alter table public.carriers add column if not exists name text;
alter table public.carriers add column if not exists connexcs_provider_id text;
alter table public.carriers add column if not exists prefix text;
alter table public.carriers add column if not exists rate_per_min numeric(10,5) default 0;
alter table public.carriers add column if not exists asr numeric(5,2) default 0;
alter table public.carriers add column if not exists acd numeric(6,2) default 0;
alter table public.carriers add column if not exists status text default 'active';
alter table public.carriers add column if not exists channels integer default 0;
alter table public.carriers add column if not exists channels_used integer default 0;
alter table public.carriers add column if not exists created_at timestamptz default now();

create table if not exists public.rate_cards (id uuid primary key default gen_random_uuid());
alter table public.rate_cards add column if not exists carrier_id uuid references public.carriers(id) on delete cascade;
alter table public.rate_cards add column if not exists name text;
alter table public.rate_cards add column if not exists prefix text;
alter table public.rate_cards add column if not exists destination text;
alter table public.rate_cards add column if not exists rate_per_min numeric(10,5) default 0;
alter table public.rate_cards add column if not exists effective_from date default current_date;
alter table public.rate_cards add column if not exists created_at timestamptz default now();

create table if not exists public.agents (id uuid primary key default gen_random_uuid());
alter table public.agents add column if not exists customer_id uuid references public.customers(id) on delete cascade;
alter table public.agents add column if not exists profile_id uuid references public.profiles(id) on delete set null;
alter table public.agents add column if not exists name text;
alter table public.agents add column if not exists email text;
alter table public.agents add column if not exists account_role text default 'agent';
alter table public.agents add column if not exists sip_username text;
alter table public.agents add column if not exists caller_id_e164 text;
alter table public.agents add column if not exists feat_campaigns boolean default true;
alter table public.agents add column if not exists feat_messaging boolean default false;
alter table public.agents add column if not exists feat_recording boolean default true;
alter table public.agents add column if not exists feat_ai boolean default false;
alter table public.agents add column if not exists is_active boolean default true;
alter table public.agents add column if not exists presence text default 'offline';
alter table public.agents add column if not exists created_at timestamptz default now();

create table if not exists public.agent_sip_secrets (
  agent_id uuid primary key references public.agents(id) on delete cascade
);
alter table public.agent_sip_secrets add column if not exists sip_password text;
alter table public.agent_sip_secrets add column if not exists updated_at timestamptz default now();
alter table public.agent_sip_secrets add column if not exists updated_by uuid references public.profiles(id) on delete set null;

create table if not exists public.numbers (id uuid primary key default gen_random_uuid());
alter table public.numbers add column if not exists e164 text;
alter table public.numbers add column if not exists provider text default 'twilio';
alter table public.numbers add column if not exists twilio_sid text;
alter table public.numbers add column if not exists country text default 'US';
alter table public.numbers add column if not exists type text default 'local';
alter table public.numbers add column if not exists status text default 'available';
alter table public.numbers add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.numbers add column if not exists agent_id uuid references public.agents(id) on delete set null;
alter table public.numbers add column if not exists monthly_cost numeric(8,2) default 0;
alter table public.numbers add column if not exists created_at timestamptz default now();

create table if not exists public.calls (id uuid primary key default gen_random_uuid());
alter table public.calls add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.calls add column if not exists agent_id uuid references public.agents(id) on delete set null;
alter table public.calls add column if not exists carrier_id uuid references public.carriers(id) on delete set null;
alter table public.calls add column if not exists direction text default 'outbound';
alter table public.calls add column if not exists from_e164 text;
alter table public.calls add column if not exists to_e164 text;
alter table public.calls add column if not exists status text default 'completed';
alter table public.calls add column if not exists disposition text;
alter table public.calls add column if not exists notes text;
alter table public.calls add column if not exists placed_by uuid references public.profiles(id) on delete set null;
alter table public.calls add column if not exists started_at timestamptz default now();
alter table public.calls add column if not exists ended_at timestamptz;
alter table public.calls add column if not exists duration_sec integer default 0;
alter table public.calls add column if not exists recording_url text;
alter table public.calls add column if not exists recording_ref text;
alter table public.calls add column if not exists ai_insight_ref text;
alter table public.calls add column if not exists connexcs_call_id text;
alter table public.calls add column if not exists disposed_at timestamptz;

create table if not exists public.leads (id uuid primary key default gen_random_uuid());
alter table public.leads add column if not exists customer_id uuid references public.customers(id) on delete cascade;
alter table public.leads add column if not exists agent_id uuid references public.agents(id) on delete set null;
alter table public.leads add column if not exists name text;
alter table public.leads add column if not exists phone text;
alter table public.leads add column if not exists email text;
alter table public.leads add column if not exists status text default 'new';
alter table public.leads add column if not exists last_outcome text;
alter table public.leads add column if not exists created_at timestamptz default now();

create table if not exists public.messages (id uuid primary key default gen_random_uuid());
alter table public.messages add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.messages add column if not exists agent_id uuid references public.agents(id) on delete set null;
alter table public.messages add column if not exists direction text default 'outbound';
alter table public.messages add column if not exists from_e164 text;
alter table public.messages add column if not exists to_e164 text;
alter table public.messages add column if not exists body text;
alter table public.messages add column if not exists status text default 'sent';
alter table public.messages add column if not exists twilio_sid text;
alter table public.messages add column if not exists created_at timestamptz default now();

create table if not exists public.invoices (id uuid primary key default gen_random_uuid());
alter table public.invoices add column if not exists customer_id uuid references public.customers(id) on delete cascade;
alter table public.invoices add column if not exists number text;
alter table public.invoices add column if not exists amount numeric(12,2) default 0;
alter table public.invoices add column if not exists status text default 'draft';
alter table public.invoices add column if not exists issued_on date default current_date;
alter table public.invoices add column if not exists due_on date;
alter table public.invoices add column if not exists created_at timestamptz default now();

create table if not exists public.payments (id uuid primary key default gen_random_uuid());
alter table public.payments add column if not exists customer_id uuid references public.customers(id) on delete cascade;
alter table public.payments add column if not exists invoice_id uuid references public.invoices(id) on delete set null;
alter table public.payments add column if not exists amount numeric(12,2) default 0;
alter table public.payments add column if not exists provider text default 'stripe';
alter table public.payments add column if not exists provider_ref text;
alter table public.payments add column if not exists status text default 'pending';
alter table public.payments add column if not exists created_at timestamptz default now();

create table if not exists public.attendance (id uuid primary key default gen_random_uuid());
alter table public.attendance add column if not exists profile_id uuid references public.profiles(id) on delete cascade;
alter table public.attendance add column if not exists clock_in timestamptz default now();
alter table public.attendance add column if not exists clock_out timestamptz;
alter table public.attendance add column if not exists status text default 'clocked_in';
alter table public.attendance add column if not exists note text;

create table if not exists public.inquiries (id uuid primary key default gen_random_uuid());
alter table public.inquiries add column if not exists reseller_id uuid references public.resellers(id) on delete set null;
alter table public.inquiries add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.inquiries add column if not exists assigned_to uuid references public.profiles(id) on delete set null;
alter table public.inquiries add column if not exists name text;
alter table public.inquiries add column if not exists email text;
alter table public.inquiries add column if not exists phone text;
alter table public.inquiries add column if not exists company text;
alter table public.inquiries add column if not exists message text;
alter table public.inquiries add column if not exists source text;
alter table public.inquiries add column if not exists status text default 'new';
alter table public.inquiries add column if not exists created_at timestamptz default now();

-- ---------- helper functions ----------
create or replace function public.dn_role() returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() $$;
create or replace function public.dn_is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('super_admin','sub_admin') from public.profiles where id = auth.uid()), false) $$;
create or replace function public.dn_customer_id() returns uuid language sql stable security definer set search_path = public as $$
  select customer_id from public.profiles where id = auth.uid() $$;
create or replace function public.dn_reseller_id() returns uuid language sql stable security definer set search_path = public as $$
  select reseller_id from public.profiles where id = auth.uid() $$;
create or replace function public.dn_agent_ids() returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.agents where profile_id = auth.uid() $$;
create or replace function public.dn_can_manage_customer(cid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select case
    when cid is null then false
    when public.dn_is_admin() then true
    when public.dn_role() in ('customer_owner','customer') then cid = public.dn_customer_id()
    when public.dn_role() = 'reseller' then exists (select 1 from public.customers c where c.id = cid and c.reseller_id = public.dn_reseller_id())
    else false end $$;

create or replace function public.dn_ensure_policy(tbl text, pol text, ddl text) returns void language plpgsql as $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename=tbl and policyname=pol) then execute ddl; end if;
end $$;
revoke execute on function public.dn_ensure_policy(text,text,text) from public, anon, authenticated;

-- ---------- RLS ----------
do $$ declare t text;
begin
  foreach t in array array['profiles','resellers','customers','agents','numbers','calls','invoices','payments',
                           'attendance','support_tickets','inquiries','follow_ups','announcements','carriers',
                           'rate_cards','leads','messages','agent_sip_secrets']
  loop
    if to_regclass('public.'||t) is not null then
      execute format('alter table public.%I enable row level security', t);
    end if;
  end loop;
  -- admin full access on everything except the secrets table
  foreach t in array array['profiles','resellers','customers','agents','numbers','calls','invoices','payments',
                           'attendance','inquiries','carriers','rate_cards','leads','messages']
  loop
    if to_regclass('public.'||t) is not null then
      perform public.dn_ensure_policy(t,'dn_admin_all',
        format('create policy dn_admin_all on public.%I for all to authenticated using (public.dn_is_admin()) with check (public.dn_is_admin())', t));
    end if;
  end loop;
end $$;

-- agent_sip_secrets: NO client access (service role only)
alter table public.agent_sip_secrets force row level security;
revoke all on table public.agent_sip_secrets from anon, authenticated, public;
grant all on table public.agent_sip_secrets to service_role;

-- scoped read/write policies
select public.dn_ensure_policy('profiles','dn_profiles_self','create policy dn_profiles_self on public.profiles for select to authenticated using (id = auth.uid() or public.dn_can_manage_customer(customer_id))');
select public.dn_ensure_policy('customers','dn_customers_sel','create policy dn_customers_sel on public.customers for select to authenticated using (public.dn_can_manage_customer(id) or (public.dn_role()=''agent'' and id = public.dn_customer_id()))');
select public.dn_ensure_policy('resellers','dn_resellers_sel','create policy dn_resellers_sel on public.resellers for select to authenticated using (id = public.dn_reseller_id())');
select public.dn_ensure_policy('agents','dn_agents_sel','create policy dn_agents_sel on public.agents for select to authenticated using (public.dn_can_manage_customer(customer_id) or profile_id = auth.uid())');
select public.dn_ensure_policy('agents','dn_agents_owner_upd','create policy dn_agents_owner_upd on public.agents for update to authenticated using (public.dn_role() in (''customer_owner'',''customer'') and customer_id = public.dn_customer_id()) with check (public.dn_role() in (''customer_owner'',''customer'') and customer_id = public.dn_customer_id())');
select public.dn_ensure_policy('agents','dn_agents_owner_ins','create policy dn_agents_owner_ins on public.agents for insert to authenticated with check (public.dn_role() in (''customer_owner'',''customer'') and customer_id = public.dn_customer_id())');
select public.dn_ensure_policy('numbers','dn_numbers_sel','create policy dn_numbers_sel on public.numbers for select to authenticated using (public.dn_can_manage_customer(customer_id) or agent_id in (select public.dn_agent_ids()))');
select public.dn_ensure_policy('calls','dn_calls_sel','create policy dn_calls_sel on public.calls for select to authenticated using (public.dn_can_manage_customer(customer_id) or agent_id in (select public.dn_agent_ids()))');
select public.dn_ensure_policy('calls','dn_calls_ins','create policy dn_calls_ins on public.calls for insert to authenticated with check (agent_id in (select public.dn_agent_ids()) or public.dn_can_manage_customer(customer_id))');
select public.dn_ensure_policy('calls','dn_calls_upd','create policy dn_calls_upd on public.calls for update to authenticated using (agent_id in (select public.dn_agent_ids()) or public.dn_can_manage_customer(customer_id)) with check (agent_id in (select public.dn_agent_ids()) or public.dn_can_manage_customer(customer_id))');
select public.dn_ensure_policy('leads','dn_leads_sel','create policy dn_leads_sel on public.leads for select to authenticated using (public.dn_can_manage_customer(customer_id) or agent_id in (select public.dn_agent_ids()))');
select public.dn_ensure_policy('messages','dn_messages_sel','create policy dn_messages_sel on public.messages for select to authenticated using (public.dn_can_manage_customer(customer_id) or agent_id in (select public.dn_agent_ids()))');
select public.dn_ensure_policy('numbers','dn_numbers_owner_upd','create policy dn_numbers_owner_upd on public.numbers for update to authenticated using (public.dn_can_manage_customer(customer_id)) with check (public.dn_can_manage_customer(customer_id))');
select public.dn_ensure_policy('invoices','dn_invoices_sel','create policy dn_invoices_sel on public.invoices for select to authenticated using (public.dn_can_manage_customer(customer_id))');
select public.dn_ensure_policy('payments','dn_payments_sel','create policy dn_payments_sel on public.payments for select to authenticated using (public.dn_can_manage_customer(customer_id))');
select public.dn_ensure_policy('attendance','dn_att_sel','create policy dn_att_sel on public.attendance for select to authenticated using (profile_id = auth.uid())');
select public.dn_ensure_policy('attendance','dn_att_ins','create policy dn_att_ins on public.attendance for insert to authenticated with check (profile_id = auth.uid())');
select public.dn_ensure_policy('attendance','dn_att_upd','create policy dn_att_upd on public.attendance for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid())');
select public.dn_ensure_policy('carriers','dn_carriers_sel','create policy dn_carriers_sel on public.carriers for select to authenticated using (true)');

-- realtime for inbound call popups
do $$ begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='calls')
  then alter publication supabase_realtime add table public.calls; end if;
end $$;

-- ============================================================================
-- BOOTSTRAP your first admin (after you create the user in Authentication):
--   1) Supabase -> Authentication -> Users -> Add user (tick "Auto Confirm")
--   2) Run:
-- insert into public.profiles (id, role, full_name, email)
-- select id, 'super_admin', 'Your Name', email from auth.users
-- where email = 'you@yourcompany.com'
-- on conflict (id) do update set role = 'super_admin';
-- ============================================================================
