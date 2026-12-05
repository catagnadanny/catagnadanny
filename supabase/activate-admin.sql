-- Ejecutar únicamente en SQL Editor del NUEVO proyecto, después de setup.sql.
-- 1. Crea tu usuario con contraseña desde Authentication > Users.
-- 2. Ejecuta este archivo para autorizar a catagna.danny23@gmail.com.
-- No pegues contraseñas ni claves privadas en este archivo.
do $$
declare
 admin_email text := 'catagna.danny23@gmail.com';
 admin_id uuid;
begin
 select id into admin_id from auth.users where lower(email)=lower(trim(admin_email));
 if admin_id is null then
  raise exception 'Primero crea ese usuario en Authentication > Users del nuevo proyecto.';
 end if;
 insert into public.administrators(user_id) values(admin_id) on conflict(user_id) do nothing;
end $$;

-- Debe devolver el correo del administrador después de la activación.
select u.email as administrador
from public.administrators a join auth.users u on u.id=a.user_id
where lower(u.email)='catagna.danny23@gmail.com';
