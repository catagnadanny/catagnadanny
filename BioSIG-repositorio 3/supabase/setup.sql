-- BioSIG: instalación independiente para un proyecto NUEVO y vacío.
-- Aplicar una sola vez. No ejecutar en el proyecto anterior.
begin;
create table public.administrators (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.administrators enable row level security;
create policy "BioSIG own admin membership" on public.administrators for select to authenticated using(user_id=(select auth.uid()));
revoke all on public.administrators from public,anon,authenticated;
grant select on public.administrators to anon,authenticated;
-- Los permisos se conceden desde SQL Editor, nunca desde el navegador.
create function public.is_admin() returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.administrators where user_id=(select auth.uid()))
$$;
revoke all on function public.is_admin() from public,anon,authenticated;
grant execute on function public.is_admin() to anon,authenticated;

create table public.biosig_resources (
 id uuid primary key default gen_random_uuid(),
 course_id text not null check(course_id in ('unidad-1','unidad-2')),
 title text not null check(length(trim(title)) between 1 and 160),
 description text not null default '' check(length(description)<=2000),
 kind text not null default 'OVA interactivo' check(kind='OVA interactivo'),
 published boolean not null default false,
 storage_prefix text not null,
 entry_path text not null,
 files text[] not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint biosig_source check (
 storage_prefix ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}$'
 and split_part(storage_prefix,'/',1)=id::text
 and entry_path ~ '\.[Hh][Tt][Mm][Ll]?$'
 and entry_path !~ '(^/|\\|(^|/)\.\.?(/|$)|[?#])'
 and cardinality(files) between 1 and 200
 and (storage_prefix||'/'||entry_path)=any(files)
 )
);
create index biosig_resources_unit_published on public.biosig_resources(course_id,published);
alter table public.biosig_resources enable row level security;
create policy "BioSIG published or admin read" on public.biosig_resources for select to anon,authenticated using(published or (select public.is_admin()));
create policy "BioSIG admin insert" on public.biosig_resources for insert to authenticated with check((select public.is_admin()));
create policy "BioSIG admin update" on public.biosig_resources for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy "BioSIG admin delete" on public.biosig_resources for delete to authenticated using((select public.is_admin()));
revoke all on public.biosig_resources from anon,authenticated;
grant select on public.biosig_resources to anon;
grant select,insert,update,delete on public.biosig_resources to authenticated;

create table public.biosig_storage_cleanup(
 id uuid primary key default gen_random_uuid(),
 paths text[] not null check(cardinality(paths) between 1 and 200),
 created_at timestamptz not null default now()
);
alter table public.biosig_storage_cleanup enable row level security;
create policy "BioSIG admin cleanup" on public.biosig_storage_cleanup for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
revoke all on public.biosig_storage_cleanup from anon,authenticated;
grant select,insert,delete on public.biosig_storage_cleanup to authenticated;

create function public.biosig_track_files() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if TG_OP='UPDATE' then
  NEW.updated_at:=clock_timestamp();
  if OLD.files is distinct from NEW.files then insert into public.biosig_storage_cleanup(paths) values(OLD.files); end if;
  return NEW;
 end if;
 insert into public.biosig_storage_cleanup(paths) values(OLD.files);
 return OLD;
end; $$;
revoke all on function public.biosig_track_files() from public,anon,authenticated;
create trigger biosig_files_update before update on public.biosig_resources for each row execute function public.biosig_track_files();
create trigger biosig_files_delete before delete on public.biosig_resources for each row execute function public.biosig_track_files();

insert into storage.buckets(id,name,public,file_size_limit) values('biosig-ovas','biosig-ovas',false,20971520);
create policy "BioSIG published files" on storage.objects for select to anon,authenticated using(bucket_id='biosig-ovas' and ((select public.is_admin()) or exists(select 1 from public.biosig_resources r where r.published and storage.objects.name=any(r.files))));
create policy "BioSIG admin upload" on storage.objects for insert to authenticated with check(bucket_id='biosig-ovas' and (select public.is_admin()));
create policy "BioSIG remove unused files" on storage.objects for delete to authenticated using(bucket_id='biosig-ovas' and (select public.is_admin()) and not exists(select 1 from public.biosig_resources r where storage.objects.name=any(r.files)));
commit;
