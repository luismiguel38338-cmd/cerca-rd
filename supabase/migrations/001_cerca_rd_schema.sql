-- CERCA RD — Migración 001: esquema completo
-- PostgreSQL + PostGIS. Aplicar en Supabase: SQL Editor o `supabase db push`.
-- 13 tablas del brief. Sin negocios inventados: businesses empieza VACÍA.
-- Solo se siembran las 18 categorías reales (nombres, no negocios).
create extension if not exists postgis;
create extension if not exists pgcrypto;

-- Roles: admin se controla por profiles.role ('user' | 'owner' | 'admin')
-- y por la lista admin_allowlist (solo el dueño la edita en Supabase).

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  role text not null default 'user' check (role in ('user','owner','admin')),
  plan text not null default 'free' check (plan in ('free','premium','business')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  icon text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  category_id uuid not null references public.categories(id),
  name text not null,
  slug text not null unique,
  description text,
  address text,
  city text,
  municipality text,
  sector text,
  latitude double precision,
  longitude double precision,
  location geography(Point, 4326) generated always as (
    case when latitude is not null and longitude is not null
      then ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
      else null end
  ) stored,
  phone text,
  whatsapp text,
  email text,
  website text,
  logo_url text,
  is_verified boolean not null default false,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  average_rating numeric(3,2) not null default 0 check (average_rating >= 0 and average_rating <= 5),
  review_count int not null default 0 check (review_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists businesses_location_idx on public.businesses using gist (location);
create index if not exists businesses_category_idx on public.businesses (category_id);
create index if not exists businesses_city_idx on public.businesses (city);
create index if not exists businesses_name_trgm_idx on public.businesses using gin (name gin_trgm_ops);

create table if not exists public.business_photos (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  url text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  open_time time,
  close_time time,
  is_closed boolean not null default false,
  unique (business_id, day_of_week)
);

create table if not exists public.products_services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  description text,
  price numeric(12,2),
  currency text not null default 'DOP',
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  photo_url text,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  list_name text not null default 'Favoritos',
  created_at timestamptz not null default now(),
  unique (user_id, business_id)
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  title text not null,
  description text,
  discount_percent int check (discount_percent is null or (discount_percent between 1 and 100)),
  photo_url text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  review_id uuid references public.reviews(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','reviewed','dismissed','action_taken')),
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('premium','business')),
  status text not null default 'pending' check (status in ('pending','active','cancelled','expired')),
  provider text,
  provider_subscription_id text,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  type text not null default 'general',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.business_claims (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  evidence_url text,
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

-- RPC geográfica real con PostGIS (sin simular distancias)
create or replace function public.businesses_nearby(p_lat double precision, p_lng double precision, p_radius_km double precision default 25)
returns setof public.businesses
language sql stable as $$
  select * from public.businesses
  where is_active = true and location is not null
    and ST_DWithin(location, ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography, p_radius_km * 1000)
  order by location <-> ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography;
$$;

-- Seed: solo las 18 categorías reales. businesses queda VACÍA.
insert into public.categories (name, slug, icon, sort_order) values
('Restaurantes','restaurantes','🍽️',1),('Colmados','colmados','🏪',2),
('Supermercados','supermercados','🛒',3),('Farmacias','farmacias','💊',4),
('Hospitales y clínicas','hospitales-clinicas','🏥',5),('Talleres mecánicos','talleres-mecanicos','🔧',6),
('Repuestos','repuestos','⚙️',7),('Salones de belleza','salones-belleza','💇',8),
('Barberías','barberias','💈',9),('Tiendas','tiendas','🛍️',10),
('Ferreterías','ferreterias','🔨',11),('Transporte','transporte','🚌',12),
('Hoteles','hoteles','🏨',13),('Servicios técnicos','servicios-tecnicos','🛠️',14),
('Plomeros','plomeros','🚰',15),('Electricistas','electricistas','⚡',16),
('Servicios profesionales','servicios-profesionales','💼',17),('Educación','educacion','🎓',18)
on conflict (slug) do nothing;

-- RLS en todas las tablas
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.businesses enable row level security;
alter table public.business_photos enable row level security;
alter table public.business_hours enable row level security;
alter table public.products_services enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.offers enable row level security;
alter table public.reports enable row level security;
alter table public.subscriptions enable row level security;
alter table public.notifications enable row level security;
alter table public.business_claims enable row level security;

create policy "categories_read" on public.categories for select using (is_active = true);
create policy "businesses_read_active" on public.businesses for select using (is_active = true);
create policy "businesses_insert_owner" on public.businesses for insert with check (auth.uid() = owner_id);
create policy "businesses_update_owner" on public.businesses for update using (auth.uid() = owner_id);
create policy "photos_read" on public.business_photos for select using (true);
create policy "hours_read" on public.business_hours for select using (true);
create policy "products_read" on public.products_services for select using (true);
create policy "reviews_read_visible" on public.reviews for select using (is_visible = true);
create policy "reviews_insert_own" on public.reviews for insert with check (auth.uid() = user_id);
create policy "offers_read_active" on public.offers for select using (is_active = true and ends_at > now());
create policy "favorites_own" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications_own" on public.notifications for select using (auth.uid() = user_id);
create policy "subscriptions_own" on public.subscriptions for select using (auth.uid() = user_id);
create policy "reports_insert" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "claims_insert_own" on public.business_claims for insert with check (auth.uid() = user_id);
create policy "profiles_read_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
-- Nota: las políticas de admin (verificar negocios, moderar reseñas) se gestionan
-- con funciones SECURITY DEFINER en el servidor; nunca con claves en el cliente.
