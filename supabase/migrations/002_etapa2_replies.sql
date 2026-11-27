-- CERCA RD — Migración 002 (Etapa 2): respuestas del propietario a reseñas
-- y actualización automática de average_rating / review_count en businesses.
-- Aplicar en Supabase SQL Editor después de la 001.

create table if not exists public.review_replies (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  reply text not null check (char_length(reply) between 1 and 1000),
  created_at timestamptz not null default now(),
  unique (review_id, owner_id)
);

alter table public.review_replies enable row level security;
create policy "replies_read" on public.review_replies for select using (true);
create policy "replies_insert_owner" on public.review_replies for insert
  with check (
    auth.uid() = owner_id
    and exists (select 1 from public.businesses b join public.reviews r on r.business_id = b.id
      where r.id = review_id and b.owner_id = auth.uid())
  );

-- Promedio y conteo reales: se recalculan solos al insertar/actualizar/borrar una reseña.
create or replace function public.refresh_business_rating()
returns trigger language plpgsql as $$
begin
  update public.businesses
  set average_rating = coalesce((select round(avg(rating)::numeric, 2) from public.reviews where business_id = coalesce(new.business_id, old.business_id) and is_visible = true), 0),
      review_count = (select count(*) from public.reviews where business_id = coalesce(new.business_id, old.business_id) and is_visible = true),
      updated_at = now()
  where id = coalesce(new.business_id, old.business_id);
  return coalesce(new, old);
end;
$$;
drop trigger if exists reviews_refresh_rating on public.reviews;
create trigger reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_business_rating();
