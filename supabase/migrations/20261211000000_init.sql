-- MADZO Real Estate: initial schema.
--
-- Public visitors (the `anon` role) can read listings, locations, categories and
-- testimonials, and can submit enquiries, but cannot read them back.
-- Staff are signed-in users listed in public.staff; only they can change content
-- or read enquiries. Signing up gives no access on its own.

-- ─── Staff ──────────────────────────────────────────────────────────────────

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text,
  created_at timestamptz not null default now()
);

alter table public.staff enable row level security;

create policy "Staff can see their own row"
  on public.staff for select to authenticated
  using (user_id = (select auth.uid()));

-- Security definer so policies can check membership without exposing the staff table.
create function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Properties ─────────────────────────────────────────────────────────────

create table public.properties (
  id text primary key,                    -- reference shown to visitors, e.g. MZ-BOF-001
  slug text not null unique,
  title text not null,
  purpose text not null check (purpose in ('buy', 'rent')),
  type text not null,                     -- property_types.value (admins can add categories)
  location text not null,                 -- locations.name (admins can add locations)
  area text not null default '',
  price bigint not null check (price >= 0), -- KES; monthly rent for rentals
  price_label text,
  land_size text,
  bedrooms integer check (bedrooms >= 0),
  bathrooms integer check (bathrooms >= 0),
  built_up_area text,
  status text not null default 'available' check (status in ('available', 'under-offer', 'sold', 'let')),
  featured boolean not null default false,
  date_added date not null default current_date,
  summary text not null default '',
  description text not null default '',
  features text[] not null default '{}',
  amenities jsonb not null default '[]' check (jsonb_typeof(amenities) = 'array'),
  investment_highlights text[] not null default '{}',
  images text[] not null default '{}',
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger properties_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

alter table public.properties enable row level security;

create policy "Anyone can read properties"
  on public.properties for select to anon, authenticated
  using (true);

create policy "Staff can add properties"
  on public.properties for insert to authenticated
  with check ((select public.is_staff()));

create policy "Staff can edit properties"
  on public.properties for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Staff can delete properties"
  on public.properties for delete to authenticated
  using ((select public.is_staff()));

-- ─── Locations and property categories ──────────────────────────────────────

create table public.locations (
  slug text primary key,
  name text not null unique deferrable initially deferred,
  image text not null default '',
  description text not null default '',
  suits text not null default '',
  position integer not null default 0
);

create table public.property_types (
  value text primary key,
  label text not null,
  position integer not null default 0
);

alter table public.locations enable row level security;
alter table public.property_types enable row level security;

create policy "Anyone can read locations"
  on public.locations for select to anon, authenticated using (true);
create policy "Staff can manage locations"
  on public.locations for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone can read property types"
  on public.property_types for select to anon, authenticated using (true);
create policy "Staff can manage property types"
  on public.property_types for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- The admin edits these as whole lists. Each function replaces the list in one
-- transaction. Security invoker: row-level security still applies, so only staff can.
create function public.replace_locations(items jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.locations
  where slug not in (select x ->> 'slug' from jsonb_array_elements(items) as x);

  insert into public.locations (slug, name, image, description, suits, position)
  select x ->> 'slug', x ->> 'name', coalesce(x ->> 'image', ''), coalesce(x ->> 'description', ''),
         coalesce(x ->> 'suits', ''), ord::integer
  from jsonb_array_elements(items) with ordinality as t (x, ord)
  on conflict (slug) do update
    set name = excluded.name, image = excluded.image, description = excluded.description,
        suits = excluded.suits, position = excluded.position;
end;
$$;

create function public.replace_property_types(items jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.property_types
  where value not in (select x ->> 'value' from jsonb_array_elements(items) as x);

  insert into public.property_types (value, label, position)
  select x ->> 'value', x ->> 'label', ord::integer
  from jsonb_array_elements(items) with ordinality as t (x, ord)
  on conflict (value) do update set label = excluded.label, position = excluded.position;
end;
$$;

revoke execute on function public.replace_locations(jsonb) from public, anon;
revoke execute on function public.replace_property_types(jsonb) from public, anon;
grant execute on function public.replace_locations(jsonb) to authenticated;
grant execute on function public.replace_property_types(jsonb) to authenticated;

-- ─── Testimonials ───────────────────────────────────────────────────────────

create table public.testimonials (
  id text primary key,
  name text not null,                     -- first name and initial only
  context text not null default '',
  quote text not null,
  verified boolean not null default false, -- false = sample, labelled as such on the site
  position bigint generated by default as identity,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;

create policy "Anyone can read testimonials"
  on public.testimonials for select to anon, authenticated using (true);
create policy "Staff can manage testimonials"
  on public.testimonials for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- ─── Enquiries ──────────────────────────────────────────────────────────────

create table public.enquiries (
  id text primary key check (id ~ '^(ENQ|MGT|LST)-[A-Z0-9]{6}$'),
  kind text not null check (kind in ('property', 'contact', 'management', 'listing')),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  phone text not null check (char_length(phone) <= 50),
  message text check (char_length(message) <= 5000),
  service text check (char_length(service) <= 200),
  property_id text check (char_length(property_id) <= 50),
  property_title text check (char_length(property_title) <= 300),
  details jsonb check (jsonb_typeof(details) = 'object' and pg_column_size(details) <= 20000)
);

create index enquiries_created_at_idx on public.enquiries (created_at desc);

alter table public.enquiries enable row level security;

-- Visitors may only add enquiries. Column grants stop them choosing the status or date.
revoke all on public.enquiries from anon, authenticated;
grant insert (id, kind, name, email, phone, message, service, property_id, property_title, details)
  on public.enquiries to anon, authenticated;
grant select, delete on public.enquiries to authenticated;
grant update (status) on public.enquiries to authenticated;

create policy "Anyone can submit an enquiry"
  on public.enquiries for insert to anon, authenticated
  with check (status = 'new');

create policy "Staff can read enquiries"
  on public.enquiries for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can update enquiries"
  on public.enquiries for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff can delete enquiries"
  on public.enquiries for delete to authenticated
  using ((select public.is_staff()));
