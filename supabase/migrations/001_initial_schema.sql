-- =========================================================
-- GymMap Syria
-- Migration 001: Initial Database Schema
-- PostgreSQL / Supabase
-- =========================================================

-- ---------------------------------------------------------
-- 1. ENUM TYPES
-- ---------------------------------------------------------

create type public.user_role as enum (
  'user',
  'owner',
  'admin'
);

create type public.club_status as enum (
  'pending',
  'approved',
  'rejected',
  'suspended'
);

create type public.gender_policy as enum (
  'men',
  'women',
  'separate_hours',
  'all'
);

create type public.week_day as enum (
  'sat',
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri'
);

create type public.review_status as enum (
  'pending',
  'approved',
  'rejected'
);


-- ---------------------------------------------------------
-- 2. COMMON FUNCTIONS
-- ---------------------------------------------------------

-- Automatically update updated_at when a record changes.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- Check whether the current authenticated user is an admin.
-- SECURITY DEFINER avoids recursive RLS checks on profiles.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'::public.user_role
  );
$$;


-- ---------------------------------------------------------
-- 3. USER PROFILES
-- ---------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,

  full_name text,
  avatar_url text,

  role public.user_role not null default 'user',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- Create a profile automatically after user registration.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name'
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();


-- Prevent users from changing their own role.

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role is distinct from new.role
     and not public.is_admin() then
    raise exception 'You are not allowed to change user roles';
  end if;

  return new;
end;
$$;

create trigger protect_profile_role_trigger
  before update on public.profiles
  for each row
  execute function public.protect_profile_role();


-- ---------------------------------------------------------
-- 4. CITIES
-- ---------------------------------------------------------

create table public.cities (
  id text primary key,
  name jsonb not null,

  is_active boolean not null default true,

  created_at timestamptz not null default now(),

  constraint cities_name_is_object
    check (jsonb_typeof(name) = 'object')
);


-- ---------------------------------------------------------
-- 5. AREAS / NEIGHBORHOODS
-- ---------------------------------------------------------

create table public.areas (
  id uuid primary key default gen_random_uuid(),

  city_id text not null references public.cities(id)
    on delete restrict,

  slug text not null,
  name jsonb not null,

  is_active boolean not null default true,

  created_at timestamptz not null default now(),

  constraint areas_name_is_object
    check (jsonb_typeof(name) = 'object'),

  constraint areas_city_slug_unique
    unique (city_id, slug)
);


-- ---------------------------------------------------------
-- 6. SPORTS
-- ---------------------------------------------------------

create table public.sports (
  id text primary key,
  name jsonb not null,

  icon text,

  is_active boolean not null default true,

  created_at timestamptz not null default now(),

  constraint sports_name_is_object
    check (jsonb_typeof(name) = 'object')
);


-- ---------------------------------------------------------
-- 7. CLUBS
-- ---------------------------------------------------------

create table public.clubs (
  id uuid primary key default gen_random_uuid(),

  -- Optional reference to the original JSON record.
  legacy_id text unique,

  owner_id uuid references public.profiles(id)
    on delete set null,

  city_id text not null references public.cities(id)
    on delete restrict,

  area_id uuid references public.areas(id)
    on delete set null,

  slug text not null unique,

  name jsonb not null,
  address jsonb not null,
  description jsonb,

  phone text,
  whatsapp text,

  price_note jsonb,

  gender public.gender_policy not null default 'all',

  has_ac boolean not null default false,
  has_solar boolean not null default false,

  featured boolean not null default false,

  status public.club_status not null default 'pending',

  -- Coordinates for the future interactive map.
  latitude double precision,
  longitude double precision,

  rejection_reason text,

  reviewed_by uuid references public.profiles(id)
    on delete set null,

  reviewed_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint clubs_name_is_object
    check (jsonb_typeof(name) = 'object'),

  constraint clubs_address_is_object
    check (jsonb_typeof(address) = 'object'),

  constraint clubs_description_is_object
    check (
      description is null
      or jsonb_typeof(description) = 'object'
    ),

  constraint clubs_price_note_is_object
    check (
      price_note is null
      or jsonb_typeof(price_note) = 'object'
    ),

  constraint clubs_latitude_valid
    check (
      latitude is null
      or latitude between -90 and 90
    ),

  constraint clubs_longitude_valid
    check (
      longitude is null
      or longitude between -180 and 180
    ),

  constraint clubs_coordinates_complete
    check (
      (latitude is null and longitude is null)
      or
      (latitude is not null and longitude is not null)
    )
);


-- Prevent owners from approving their own clubs or changing
-- administrative fields.

create or replace function public.protect_club_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then

    if tg_op = 'INSERT' then
      if new.owner_id is distinct from (select auth.uid())
         or new.status <> 'pending'::public.club_status
         or new.featured <> false
         or new.reviewed_by is not null
         or new.reviewed_at is not null then
        raise exception 'Invalid club submission';
      end if;

    else
      if new.owner_id is distinct from old.owner_id
         or new.status is distinct from old.status
         or new.featured is distinct from old.featured
         or new.reviewed_by is distinct from old.reviewed_by
         or new.reviewed_at is distinct from old.reviewed_at
         or new.rejection_reason is distinct from old.rejection_reason then
        raise exception 'You cannot modify administrative club fields';
      end if;
    end if;

  end if;

  return new;
end;
$$;

create trigger protect_club_admin_fields_trigger
  before insert or update on public.clubs
  for each row
  execute function public.protect_club_admin_fields();


-- ---------------------------------------------------------
-- 8. CLUB SPORTS
-- ---------------------------------------------------------

create table public.club_sports (
  club_id uuid not null references public.clubs(id)
    on delete cascade,

  sport_id text not null references public.sports(id)
    on delete restrict,

  primary key (club_id, sport_id)
);


-- ---------------------------------------------------------
-- 9. CLUB SCHEDULES
-- ---------------------------------------------------------

create table public.club_schedules (
  id uuid primary key default gen_random_uuid(),

  club_id uuid not null references public.clubs(id)
    on delete cascade,

  day public.week_day not null,

  start_time time not null,
  end_time time not null,

  activity jsonb,

  created_at timestamptz not null default now(),

  constraint schedule_valid_time
    check (start_time < end_time),

  constraint schedule_activity_is_object
    check (
      activity is null
      or jsonb_typeof(activity) = 'object'
    )
);


-- ---------------------------------------------------------
-- 10. CLUB PHOTOS
-- ---------------------------------------------------------

create table public.club_photos (
  id uuid primary key default gen_random_uuid(),

  club_id uuid not null references public.clubs(id)
    on delete cascade,

  storage_path text not null unique,

  alt_text jsonb,

  is_cover boolean not null default false,

  sort_order integer not null default 0,

  created_at timestamptz not null default now(),

  constraint photo_alt_text_is_object
    check (
      alt_text is null
      or jsonb_typeof(alt_text) = 'object'
    )
);


-- ---------------------------------------------------------
-- 11. REVIEWS
-- ---------------------------------------------------------

create table public.reviews (
  id uuid primary key default gen_random_uuid(),

  club_id uuid not null references public.clubs(id)
    on delete cascade,

  user_id uuid not null references public.profiles(id)
    on delete cascade,

  rating smallint not null,

  comment text,

  status public.review_status not null default 'pending',

  reviewed_by uuid references public.profiles(id)
    on delete set null,

  reviewed_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint reviews_rating_range
    check (rating between 1 and 5),

  constraint reviews_one_per_user_per_club
    unique (club_id, user_id)
);


-- Prevent users from approving their own reviews.

create or replace function public.protect_review_moderation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then

    if tg_op = 'INSERT' then
      if new.user_id is distinct from (select auth.uid())
         or new.status <> 'pending'::public.review_status
         or new.reviewed_by is not null
         or new.reviewed_at is not null then
        raise exception 'Invalid review submission';
      end if;

    else
      if new.user_id is distinct from old.user_id
         or new.club_id is distinct from old.club_id
         or new.status is distinct from old.status
         or new.reviewed_by is distinct from old.reviewed_by
         or new.reviewed_at is distinct from old.reviewed_at then
        raise exception 'You cannot modify review moderation fields';
      end if;
    end if;

  end if;

  return new;
end;
$$;

create trigger protect_review_moderation_trigger
  before insert or update on public.reviews
  for each row
  execute function public.protect_review_moderation();


-- ---------------------------------------------------------
-- 12. UPDATED_AT TRIGGERS
-- ---------------------------------------------------------

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger clubs_updated_at
  before update on public.clubs
  for each row execute function public.set_updated_at();

create trigger reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();


-- ---------------------------------------------------------
-- 13. INDEXES
-- ---------------------------------------------------------

create index clubs_city_id_idx
  on public.clubs(city_id);

create index clubs_area_id_idx
  on public.clubs(area_id);

create index clubs_owner_id_idx
  on public.clubs(owner_id);

create index clubs_status_idx
  on public.clubs(status);

create index clubs_approved_featured_idx
  on public.clubs(featured desc, created_at desc)
  where status = 'approved';

create index club_sports_sport_id_idx
  on public.club_sports(sport_id);

create index club_schedules_club_day_idx
  on public.club_schedules(club_id, day);

create index club_photos_club_sort_idx
  on public.club_photos(club_id, sort_order);

create index reviews_club_status_idx
  on public.reviews(club_id, status);


-- ---------------------------------------------------------
-- 14. ENABLE ROW LEVEL SECURITY
-- ---------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.areas enable row level security;
alter table public.sports enable row level security;
alter table public.clubs enable row level security;
alter table public.club_sports enable row level security;
alter table public.club_schedules enable row level security;
alter table public.club_photos enable row level security;
alter table public.reviews enable row level security;


-- ---------------------------------------------------------
-- 15. PROFILES POLICIES
-- ---------------------------------------------------------

create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or (select public.is_admin())
);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (
  id = (select auth.uid())
  or (select public.is_admin())
)
with check (
  id = (select auth.uid())
  or (select public.is_admin())
);


-- ---------------------------------------------------------
-- 16. CITIES POLICIES
-- ---------------------------------------------------------

create policy "Anyone can view active cities"
on public.cities
for select
to anon, authenticated
using (
  is_active = true
  or (select public.is_admin())
);

create policy "Admins can manage cities"
on public.cities
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- ---------------------------------------------------------
-- 17. AREAS POLICIES
-- ---------------------------------------------------------

create policy "Anyone can view active areas"
on public.areas
for select
to anon, authenticated
using (
  is_active = true
  or (select public.is_admin())
);

create policy "Admins can manage areas"
on public.areas
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- ---------------------------------------------------------
-- 18. SPORTS POLICIES
-- ---------------------------------------------------------

create policy "Anyone can view active sports"
on public.sports
for select
to anon, authenticated
using (
  is_active = true
  or (select public.is_admin())
);

create policy "Admins can manage sports"
on public.sports
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));


-- ---------------------------------------------------------
-- 19. CLUBS POLICIES
-- ---------------------------------------------------------

create policy "Anyone can view approved clubs"
on public.clubs
for select
to anon, authenticated
using (
  status = 'approved'
  or owner_id = (select auth.uid())
  or (select public.is_admin())
);

create policy "Owners can submit clubs"
on public.clubs
for insert
to authenticated
with check (
  owner_id = (select auth.uid())
  and status = 'pending'
  and featured = false
  and exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'owner'
  )
);

create policy "Owners can update their clubs"
on public.clubs
for update
to authenticated
using (
  owner_id = (select auth.uid())
  or (select public.is_admin())
)
with check (
  owner_id = (select auth.uid())
  or (select public.is_admin())
);

create policy "Admins can delete clubs"
on public.clubs
for delete
to authenticated
using ((select public.is_admin()));


-- ---------------------------------------------------------
-- 20. CLUB SPORTS POLICIES
-- ---------------------------------------------------------

create policy "Users can view sports of visible clubs"
on public.club_sports
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_sports.club_id
      and (
        clubs.status = 'approved'
        or clubs.owner_id = (select auth.uid())
        or (select public.is_admin())
      )
  )
);

create policy "Owners can manage their club sports"
on public.club_sports
for all
to authenticated
using (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_sports.club_id
      and clubs.owner_id = (select auth.uid())
  )
  or (select public.is_admin())
)
with check (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_sports.club_id
      and clubs.owner_id = (select auth.uid())
  )
  or (select public.is_admin())
);


-- ---------------------------------------------------------
-- 21. CLUB SCHEDULES POLICIES
-- ---------------------------------------------------------

create policy "Users can view schedules of visible clubs"
on public.club_schedules
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_schedules.club_id
      and (
        clubs.status = 'approved'
        or clubs.owner_id = (select auth.uid())
        or (select public.is_admin())
      )
  )
);

create policy "Owners can manage their club schedules"
on public.club_schedules
for all
to authenticated
using (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_schedules.club_id
      and clubs.owner_id = (select auth.uid())
  )
  or (select public.is_admin())
)
with check (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_schedules.club_id
      and clubs.owner_id = (select auth.uid())
  )
  or (select public.is_admin())
);


-- ---------------------------------------------------------
-- 22. CLUB PHOTOS POLICIES
-- ---------------------------------------------------------

create policy "Users can view photos of visible clubs"
on public.club_photos
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_photos.club_id
      and (
        clubs.status = 'approved'
        or clubs.owner_id = (select auth.uid())
        or (select public.is_admin())
      )
  )
);

create policy "Owners can manage their club photos"
on public.club_photos
for all
to authenticated
using (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_photos.club_id
      and clubs.owner_id = (select auth.uid())
  )
  or (select public.is_admin())
)
with check (
  exists (
    select 1
    from public.clubs
    where clubs.id = club_photos.club_id
      and clubs.owner_id = (select auth.uid())
  )
  or (select public.is_admin())
);


-- ---------------------------------------------------------
-- 23. REVIEWS POLICIES
-- ---------------------------------------------------------

create policy "Users can view approved reviews"
on public.reviews
for select
to anon, authenticated
using (
  status = 'approved'
  or user_id = (select auth.uid())
  or (select public.is_admin())
);

create policy "Authenticated users can submit reviews"
on public.reviews
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
);

create policy "Users can update their own reviews"
on public.reviews
for update
to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_admin())
)
with check (
  user_id = (select auth.uid())
  or (select public.is_admin())
);

create policy "Admins can delete reviews"
on public.reviews
for delete
to authenticated
using ((select public.is_admin()));


-- =========================================================
-- END OF MIGRATION 001
-- =========================================================
-- Admins can create clubs directly from the dashboard.
CREATE POLICY "Admins can insert clubs"
ON public.clubs
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

