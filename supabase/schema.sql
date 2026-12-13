-- ============================================================
-- SaveBite Database Schema & Seed Data (PostgreSQL / Supabase)
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor
-- ============================================================

-- Bersihkan tabel versi lama (jika ada) agar struktur kolom selalu sesuai
drop table if exists public.community_comments cascade;
drop table if exists public.community_posts cascade;
drop table if exists public.orders cascade;
drop table if exists public.stores cascade;
drop table if exists public.profiles cascade;

-- 1. Tabel Profil Pengguna (terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

-- Otomatis buat baris di profiles setiap kali user mendaftar via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do update
    set name = excluded.name,
        email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Tabel Toko Mitra & Surprise Bag
create table if not exists public.stores (
  id bigint primary key,
  name text not null,
  category text not null,
  distance_km numeric(4, 1) not null,
  pickup text not null,
  rating numeric(2, 1) not null default 4.5,
  price integer not null,
  original_price integer not null,
  location text not null,
  image text not null,
  bag_name text not null,
  description text not null,
  slot integer not null default 3,
  created_at timestamptz not null default now()
);

-- 3. Tabel Pesanan (FR-07 Checkout & FR-08 Order Tracking)
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  store_id bigint references public.stores(id) on delete set null,
  store_name text not null,
  category text not null default 'Surprise Bag',
  image text not null default '/images/stores/artisan-bakery.jpg',
  bag_name text not null,
  location text not null,
  pickup_window text not null,
  original_price integer not null,
  discount_price integer not null,
  quantity integer not null default 1 check (quantity > 0),
  total_pay integer not null,
  saved_money integer not null default 0,
  total_co2 text not null default '0.8',
  payment_method text not null default 'QRIS',
  customer_name text not null default 'Tamu SaveBite',
  customer_email text not null default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'ready', 'picked_up')),
  created_at timestamptz not null default now()
);

-- 4. Tabel Postingan Komunitas (FR-12 Community)
create table if not exists public.community_posts (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  author text not null,
  handle text not null,
  avatar text not null default 'SB',
  title text not null default '',
  text text not null,
  image text not null default '',
  likes integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Tabel Komentar Komunitas
create table if not exists public.community_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.community_posts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author text not null,
  text text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security (RLS) Policies untuk MVP Demo
-- ============================================================
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.orders enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;

-- Profiles: user bisa melihat & memperbarui profilnya sendiri
drop policy if exists "Profiles selectable by owner" on public.profiles;
create policy "Profiles selectable by owner"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Profiles updatable by owner" on public.profiles;
create policy "Profiles updatable by owner"
  on public.profiles for update
  using (auth.uid() = id);

-- Stores: dapat dibaca publik untuk halaman Home, Explore, Detail Toko
drop policy if exists "Stores readable by everyone" on public.stores;
create policy "Stores readable by everyone"
  on public.stores for select
  using (true);

-- Orders: mendukung alur pemesanan & tracking MVP (baik user login maupun tamu demo)
drop policy if exists "Orders readable by everyone" on public.orders;
create policy "Orders readable by everyone"
  on public.orders for select
  using (true);

drop policy if exists "Orders insertable by everyone" on public.orders;
create policy "Orders insertable by everyone"
  on public.orders for insert
  with check (user_id is null or auth.uid() = user_id);

drop policy if exists "Orders updatable for status tracking" on public.orders;
create policy "Orders updatable for status tracking"
  on public.orders for update
  using (true);

-- Community Posts & Comments
drop policy if exists "Community posts readable by everyone" on public.community_posts;
create policy "Community posts readable by everyone"
  on public.community_posts for select
  using (true);

drop policy if exists "Community posts insertable by everyone" on public.community_posts;
create policy "Community posts insertable by everyone"
  on public.community_posts for insert
  with check (user_id is null or auth.uid() = user_id);

drop policy if exists "Community posts updatable for likes" on public.community_posts;
create policy "Community posts updatable for likes"
  on public.community_posts for update
  using (true);

drop policy if exists "Community comments readable by everyone" on public.community_comments;
create policy "Community comments readable by everyone"
  on public.community_comments for select
  using (true);

drop policy if exists "Community comments insertable by everyone" on public.community_comments;
create policy "Community comments insertable by everyone"
  on public.community_comments for insert
  with check (user_id is null or auth.uid() = user_id);

-- ============================================================
-- Grant Privileges untuk PostgREST (anon & authenticated)
-- ============================================================
grant usage on schema public to anon, authenticated;
grant select on public.stores to anon, authenticated;
grant select, insert, update on public.orders to anon, authenticated;
grant select, insert, update on public.community_posts to anon, authenticated;
grant select, insert on public.community_comments to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- ============================================================
-- Seed Data: 8 Toko Mitra SaveBite
-- ============================================================
insert into public.stores (
  id, name, category, distance_km, pickup, rating, price, original_price,
  location, image, bag_name, description, slot
) values
  (1, 'Artisan Bakery Co.', 'Roti & Kue', 1.2, '17.00 - 20.00', 4.8, 25000, 75000, 'Kebayoran Baru, Jakarta Selatan', '/images/stores/artisan-bakery.jpg', 'Surprise Bag Roti & Pastry', 'Croissant, sourdough, dan aneka pastry hangat layak konsumsi hari ini.', 4),
  (2, 'Green Garden Bistro', 'Makanan', 0.8, '08.00 - 10.00', 4.7, 15000, 50000, 'Senopati, Jakarta Selatan', '/images/stores/green-garden.jpg', 'Surprise Bag Salad & Grain Bowl', 'Salad segar, roasted veggies, dan grain bowl siap santap.', 3),
  (3, 'FORE', 'Minuman', 5.0, '17.00 - 20.00', 4.8, 18000, 50000, 'Kemang Raya, Jakarta Selatan', '/images/stores/fore-coffee.jpg', 'Surprise Bag Kopi & Matcha', '2 cup minuman kopi susu atau matcha latte pilihan barista.', 5),
  (4, 'Chimil Dimsum', 'Makanan', 0.6, '18.00 - 20.00', 4.9, 20000, 55000, 'Blok M, Jakarta Selatan', '/images/stores/chimil-dimsum.svg', 'Surprise Bag Dimsum Hangat', 'Paket siomay, hakau, dan pangsit kukus lengkap dengan chili oil.', 4),
  (5, 'Roti Soft', 'Roti & Kue', 2.1, '19.00 - 21.00', 4.6, 12000, 40000, 'Fatmawati, Jakarta Selatan', '/images/stores/roti-soft.svg', 'Surprise Bag Roti Manis', 'Aneka roti susu lembut, brioche cokelat, dan roti keju.', 6),
  (6, 'Kopi Sudut', 'Minuman', 1.5, '19.00 - 21.00', 4.5, 14000, 35000, 'Cipete, Jakarta Selatan', '/images/stores/kopi-sudut.jpg', 'Surprise Bag Es Kopi & Snack', 'Es kopi susu gula aren ditemani 1 butter croissant renyah.', 3),
  (7, 'Nasi Bu Ani', 'Makanan', 3.2, '20.00 - 21.30', 4.4, 12000, 35000, 'Pasar Minggu, Jakarta Selatan', '/images/stores/nasi-bu-ani.jpg', 'Surprise Bag Nasi Campur', 'Nasi hangat dengan ayam bakar, tumis sayur, tempe, dan sambal.', 5),
  (8, 'Cake Corner', 'Roti & Kue', 0.9, '18.00 - 20.00', 4.7, 22000, 60000, 'Pondok Indah, Jakarta Selatan', '/images/stores/cake-corner.svg', 'Surprise Bag Slice Cake & Tart', 'Potongan kue matcha, chocolate tart, dan pastry pilihan toko.', 3)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  distance_km = excluded.distance_km,
  pickup = excluded.pickup,
  rating = excluded.rating,
  price = excluded.price,
  original_price = excluded.original_price,
  location = excluded.location,
  image = excluded.image,
  bag_name = excluded.bag_name,
  description = excluded.description,
  slot = excluded.slot;

-- Seed Data: Postingan Komunitas Awal (hanya jika tabel masih kosong)
insert into public.community_posts (author, handle, avatar, title, text, image, likes)
select * from (
  values
    ('Olivia', '@olivia.savebite', 'OL', 'Tips Mengolah roti sisa menjadi Pizza Lezat', 'Roti tawar atau sourdough sisa Surprise Bag jangan langsung dibuang! Oles saus tomat, beri topping keju & basil lalu panggang 8 menit jadi pizza renyah.', '/images/community-pizza.jpg', 128),
    ('Nabila', '@nabila.savebite', 'NB', 'Berburu Surprise Bag sore di Artisan Bakery Co.', 'Tadi sore baru nyelamatin 2 kotak roti gandum dan pastry dari bakery dekat kampus. Dipotong kecil lalu disimpan di wadah kedap udara biar awet sampai besok pagi!', '/images/stores/artisan-bakery.jpg', 42),
    ('Faiza', '@faiza.bite', 'FZ', 'Zero waste makan malam hemat', 'Sisa nasi putih dan sayuran tumis semalam enaknya dibikin nasi goreng kampung pakai telur. Hemat budget sekaligus cegah food waste!', '/images/stores/nasi-bu-ani.jpg', 24)
) as seed(author, handle, avatar, title, text, image, likes)
where not exists (select 1 from public.community_posts limit 1);

-- Seed Data: Contoh Order #SB-98231 sesuai Preview Figma Slide 6
insert into public.orders (
  id, store_id, store_name, category, image, bag_name, location, pickup_window,
  original_price, discount_price, quantity, total_pay, saved_money, total_co2,
  payment_method, customer_name, status
) values (
  'SB-98231', 1, 'Artisan Bakery Co.', 'Roti & Kue', '/images/stores/artisan-bakery.jpg',
  'Surprise Bag Roti & Pastry', 'Kebayoran Baru, Jakarta Selatan', '17.00 - 20.00',
  75000, 25000, 1, 25000, 50000, '0.8', 'QRIS', 'Nabila', 'confirmed'
)
on conflict (id) do nothing;
