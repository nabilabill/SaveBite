# Panduan Integrasi Supabase, GitHub, dan Vercel — SaveBite

Panduan ini disusun sesuai arsitektur proyek **SaveBite** (`Next.js` + `API Routes` + `Supabase PostgreSQL & Auth`).

---

## 1. Ambil URL dan Anon Key di Supabase
1. Buka dashboard project Anda di [Supabase](https://supabase.com/dashboard).
2. Masuk ke menu **Project Settings** (ikon gerigi di kiri bawah) → **API** (atau **Data API** & **API Keys**).
3. Salin dua nilai berikut:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **anon public key** (kunci publik untuk client & server Next.js)

---

## 2. Buat File `.env.local`
Di dalam folder `SaveBite/`, salin `.env.example` menjadi `.env.local` lalu isi dengan nilai dari Langkah 1:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

> Catatan: `.env.local` otomatis diabaikan oleh `.gitignore` agar kredensial tidak ikut ter-push ke GitHub.

---

## 3. Jalankan SQL Schema & Seed Data
1. Di Supabase Dashboard, buka menu **SQL Editor** → **New query**.
2. Buka file `supabase/schema.sql` dari repositori ini, salin seluruh isinya, tempel ke SQL Editor, lalu klik **Run**.
3. Script tersebut akan membuat:
   - Tabel `profiles` (+ trigger otomatis setiap user mendaftar)
   - Tabel `stores` (terisi otomatis 8 toko mitra SaveBite)
   - Tabel `orders` (termasuk contoh pesanan `#SB-98231`)
   - Tabel `community_posts` & `community_comments` (terisi 3 postingan awal komunitas)
   - Kebijakan **Row Level Security (RLS)** agar aplikasi bisa membaca dan menyimpan data dengan aman.

---

## 4. Pengaturan Supabase Auth untuk Demo
Agar user yang baru mendaftar di halaman `/login` (**Daftar**) langsung masuk tanpa harus verifikasi link email terlebih dahulu:
1. Buka **Authentication** → **Providers** → **Email** di Supabase Dashboard.
2. Matikan toggle **Confirm email** lalu klik **Save**.

---

## 5. Jalankan & Uji Koneksi Secara Lokal
Jika server `next dev` sedang berjalan, restart server (`Ctrl+C` lalu `npm run dev`) agar `.env.local` terbaca:

```bash
npm run dev
```

Lalu cek endpoint berikut di browser:
- `http://localhost:3000/api/health` → harus menampilkan `"connected": true`
- `http://localhost:3000/api/stores` → harus menampilkan `"source": "supabase"` beserta 8 data toko
- `http://localhost:3000/login` → badge berubah menjadi **Terhubung ke Supabase Auth**

### Alur Uji End-to-End:
1. Buka `/login` → pilih tab **Daftar** → buat akun baru (otomatis tersimpan di `Authentication → Users` dan `public.profiles`).
2. Buka `/` (**Beranda**) → pilih toko (misal **Artisan Bakery Co.**) → **Surprise Bag** → **Pesan Sekarang**.
3. Di `/checkout` → klik **Bayar Sekarang** → pesanan tersimpan ke tabel `public.orders`.
4. Di `/orders/[id]` → klik **Simulasi Tahap Berikutnya →** → refresh halaman, status (`Confirmed → Ready → Picked Up`) tetap tersimpan di database Supabase.
5. Buka `/community` → buat postingan baru, beri like, dan tulis komentar → refresh halaman, data tetap tersimpan di `public.community_posts` dan `public.community_comments`.

---

## 6. Push ke GitHub & Deploy ke Vercel
1. Pastikan build & lint bersih:
   ```bash
   npm run lint
   npm run build
   ```
2. Commit dan push ke repositori GitHub (`https://github.com/nabilabill/SaveBite`):
   ```bash
   git add .
   git commit -m "feat: integrate Supabase Auth, PostgreSQL, and API routes"
   git push origin main
   ```
   *(Jika Anda bekerja di branch fitur seperti `feat/auth-checkout-tracking`, push ke branch tersebut lalu buat Pull Request di GitHub).*
3. Deploy di [Vercel](https://vercel.com):
   - Import repository `nabilabill/SaveBite`.
   - Pada bagian **Environment Variables**, tambahkan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Klik **Deploy**.
