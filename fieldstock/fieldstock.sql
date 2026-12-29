-- Run once in the SQL editor of a new Supabase project. Save the returned owner key privately.
begin;
create schema fieldstock;
revoke all on schema fieldstock from public,anon,authenticated;
create table fieldstock.accounts (
 id uuid primary key default gen_random_uuid(), label text not null, scope text not null check(scope in ('owner','editor','viewer')),
 fingerprint bytea unique not null, active boolean not null default true
);
create table fieldstock.book (id int primary key check(id=1), rev bigint not null, data jsonb not null);
insert into fieldstock.book values(1,0,'{"company":{"name":"My business"},"seq":0,"products":[],"lots":[],"people":[],"docs":[]}');
create table fieldstock.changes(rev bigint primary key, actor uuid references fieldstock.accounts, saved timestamptz default now(), operation text not null);
alter table fieldstock.accounts enable row level security;
alter table fieldstock.changes enable row level security;
alter table fieldstock.book enable row level security;
revoke all on all tables in schema fieldstock from public,anon,authenticated;

-- Only a project administrator can issue or replace the owner key.
create function fieldstock.owner_key() returns text language plpgsql set search_path='' as $$
declare k text:=gen_random_uuid()::text||gen_random_uuid()::text;
begin
 update fieldstock.accounts set active=false where scope='owner';
 insert into fieldstock.accounts(label,scope,fingerprint) values('Owner','owner',sha256(convert_to(k,'UTF8')));
 return k;
end $$;
revoke all on function fieldstock.owner_key() from public,anon,authenticated;

-- A single narrow RPC mediates every browser request. No direct table access.
create function public.fieldstock_api(credential text, op text, payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who fieldstock.accounts%rowtype; rec fieldstock.book%rowtype;
 k text; newdata jsonb; members jsonb; label_in text;
begin
 if length(credential) is distinct from 72 then raise exception 'Invalid or revoked key'; end if;
 select * into who from fieldstock.accounts where active and fingerprint=sha256(convert_to(credential,'UTF8')) for share;
 if not found then raise exception 'Invalid or revoked key'; end if;
 if op in ('members','add','remove') then
  if who.scope <> 'owner' then raise exception 'Owner access required'; end if;
  if op='add' then
   label_in:=trim(payload->>'label');
   if coalesce(length(label_in),0) not between 1 and 60 or coalesce(payload->>'scope','') not in ('editor','viewer') then raise exception 'Check member details'; end if;
   k:=gen_random_uuid()::text||gen_random_uuid()::text;
   insert into fieldstock.accounts(label,scope,fingerprint) values(label_in,payload->>'scope',sha256(convert_to(k,'UTF8')));
  elsif op='remove' then
   update fieldstock.accounts set active=false where id=(payload->>'id')::uuid and scope<>'owner';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'label',label,'scope',scope) order by label),'[]') into members from fieldstock.accounts where active and scope<>'owner';
  return jsonb_build_object('members',members,'issued',k);
 end if;
 if op='save' then
  if who.scope='viewer' then raise exception 'Read-only access'; end if;
  select * into rec from fieldstock.book where id=1 for update;
  if rec.rev is distinct from (payload->>'rev')::bigint then raise exception 'Another user saved changes. Close this form and sync before retrying.'; end if;
  newdata:=payload->'b';
  if (jsonb_typeof(newdata->'products')='array' and jsonb_typeof(newdata->'lots')='array'
   and jsonb_typeof(newdata->'people')='array' and jsonb_typeof(newdata->'docs')='array'
   and jsonb_typeof(newdata->'company')='object' and (newdata->>'seq')::bigint=(rec.data->>'seq')::bigint+1
   and jsonb_array_length(newdata->'docs')>=jsonb_array_length(rec.data->'docs')
   and jsonb_array_length(newdata->'products')>=jsonb_array_length(rec.data->'products')
   and jsonb_array_length(newdata->'lots')>=jsonb_array_length(rec.data->'lots')
   and jsonb_array_length(newdata->'people')>=jsonb_array_length(rec.data->'people')) is not true then raise exception 'Invalid inventory'; end if;
  if who.scope<>'owner' and newdata->'company' is distinct from rec.data->'company' then raise exception 'Owner access required'; end if;
  if octet_length(newdata::text)>3500000 then raise exception 'Inventory too large. Export and migrate before adding records.'; end if;
  update fieldstock.book set data=newdata,rev=rev+1 where id=1 returning * into rec;
  insert into fieldstock.changes(rev,actor,operation) values(rec.rev,who.id,left(payload->>'kind',32));
 elsif op='load' then
  select * into rec from fieldstock.book where id=1;
 else raise exception 'Unknown operation';
 end if;
 return jsonb_build_object('label',who.label,'scope',who.scope,'rev',rec.rev,'b',rec.data);
end $$;
revoke all on function public.fieldstock_api(text,text,jsonb) from public;
grant execute on function public.fieldstock_api(text,text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
select fieldstock.owner_key() as private_owner_key;
