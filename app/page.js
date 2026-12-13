'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Card from '@/components/Card';
import Badge from '@/components/Badge';
import SaveBiteLogo from '@/components/SaveBiteLogo';
import { categories, stores as fallbackStores } from '@/data/stores';

const rupiah = (n) => `Rp${n.toLocaleString('id-ID')}`;

const CATEGORY_ICONS = {
  Semua: '🏪',
  'Roti & Kue': '🥐',
  Makanan: '🥗',
  Minuman: '☕',
  Lainnya: '🍱',
};

function subscribeUser(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('savebite-user-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('savebite-user-change', callback);
  };
}

function getUserSnapshot() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('savebite_user');
}

function getServerUserSnapshot() {
  return null;
}

function parseUser(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function Home() {
  const router = useRouter();
  const rawUser = useSyncExternalStore(
    subscribeUser,
    getUserSnapshot,
    getServerUserSnapshot
  );
  const activeUser = parseUser(rawUser);
  const userName = activeUser?.name || '';

  const [storeList, setStoreList] = useState(fallbackStores);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([1, 4]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/stores')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !Array.isArray(json?.stores) || json.stores.length === 0) {
          return;
        }
        setStoreList(json.stores);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleFavorite = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  const filteredStores =
    selectedCategory === 'Semua'
      ? storeList
      : storeList.filter((s) => s.category === selectedCategory);

  const nearbyBags = filteredStores.slice(0, 4);
  const popularStores = [...filteredStores]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  return (
    <main className="px-5 pt-5">
      {/* Header Profil & Tombol Masuk ala Preview Figma */}
      <header className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/login"
            aria-label="Akun pengguna"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-dark text-sm font-bold text-white shadow-xs"
          >
            {userName ? userName.charAt(0).toUpperCase() : 'S'}
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold leading-tight text-brand-dark">
              {userName ? `Hai, ${userName} 👋` : 'Hai, Selamat Datang 👋'}
            </h1>
            <p className="truncate text-xs text-muted">
              Mau selamatkan makanan apa hari ini?
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/login"
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
              activeUser
                ? 'border border-line bg-white text-brand-dark hover:bg-mint/50'
                : 'bg-brand-dark text-white shadow-xs hover:bg-brand'
            }`}
          >
            {activeUser ? 'Akun' : 'Masuk'}
          </Link>
          <Link
            href="/welcome?replay=1"
            aria-label="Tentang SaveBite"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white shadow-xs hover:bg-mint/50"
          >
            <SaveBiteLogo className="h-5 w-5" />
          </Link>
        </div>
      </header>

      {/* Hero Promo Banner (Tema Deep Forest Green PPT Slide 1) */}
      <section className="mt-4 overflow-hidden rounded-2xl bg-brand-dark text-white shadow-xs">
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-semibold text-mint">
              Save Food, Save Earth
            </span>
            <h2 className="mt-2 text-base font-bold leading-snug">
              Selamatkan Surprise Bag Hingga 70% Lebih Hemat
            </h2>
            <p className="mt-1 text-[11px] text-brand-light">
              Kurangi food waste dari toko & UMKM sekitar.
            </p>
          </div>
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15">
            <Image
              src="/images/hero-pastry.jpg"
              alt="Surprise Bag SaveBite"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="mt-4">
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted">
            🔍
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari toko atau makanan..."
            className="w-full rounded-full border border-line bg-white py-3 pl-10 pr-4 text-sm text-ink outline-none focus:border-brand"
          />
        </div>
      </form>

      {/* Kategori (Gaya Figma Slide 6) */}
      <section className="mt-5">
        <h2 className="mb-3 text-base font-bold text-ink">Kategori</h2>
        <div className="grid grid-cols-5 gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-lg transition ${
                    active
                      ? 'border-brand bg-mint text-brand-dark shadow-xs'
                      : 'border-line bg-white text-muted hover:border-brand-light'
                  }`}
                >
                  {CATEGORY_ICONS[cat] || '🍽️'}
                </span>
                <span
                  className={`text-[11px] leading-tight ${
                    active ? 'font-semibold text-brand-dark' : 'text-muted'
                  }`}
                >
                  {cat}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Surprise Bag Terdekat */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-ink">
            Surprise Bag Terdekat
          </h2>
          <Link
            href="/explore"
            className="text-xs font-semibold text-brand hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
          {nearbyBags.map((b) => {
            const isFav = favorites.includes(b.id);
            return (
              <Link
                key={b.id}
                href={`/store/${b.id}`}
                className="w-48 shrink-0"
              >
                <Card className="overflow-hidden p-0 transition hover:border-brand-light">
                  <div className="relative h-28 w-full bg-mint">
                    <Image
                      src={b.image}
                      alt={b.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-ink shadow-xs">
                      ★ {b.rating}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, b.id)}
                      aria-label={`Favoritkan ${b.name}`}
                      className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-xs shadow-xs"
                    >
                      {isFav ? '💚' : '🤍'}
                    </button>
                  </div>
                  <div className="p-3">
                    <h3 className="truncate text-sm font-bold text-ink">
                      {b.name}
                    </h3>
                    <p className="mt-1 truncate text-[11px] text-muted">
                      {String(b.distanceKm).replace('.', ',')} km | {b.pickup}
                    </p>
                    <p className="mt-2 flex items-baseline gap-1.5 text-sm">
                      <span className="text-[11px] text-muted line-through">
                        {rupiah(b.originalPrice)}
                      </span>
                      <span className="font-bold text-brand-dark">
                        {rupiah(b.price)}
                      </span>
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
          {nearbyBags.length === 0 && (
            <Card className="w-full text-center text-xs text-muted">
              Belum ada Surprise Bag untuk kategori ini.
            </Card>
          )}
        </div>
      </section>

      {/* Toko Populer */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-ink">Toko Populer</h2>
          <Link
            href="/explore"
            className="text-xs font-semibold text-brand hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="space-y-3">
          {popularStores.map((s) => (
            <Link key={s.id} href={`/store/${s.id}`} className="block">
              <Card className="flex items-center gap-3 p-3 transition hover:border-brand-light">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-mint">
                  <Image
                    src={s.image}
                    alt={s.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-ink">
                    {s.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {s.category} · {String(s.distanceKm).replace('.', ',')} km |{' '}
                    {s.pickup}
                  </p>
                  <p className="mt-1 text-xs">
                    <span className="font-bold text-brand-dark">
                      {rupiah(s.price)}
                    </span>{' '}
                    <span className="text-[11px] text-muted line-through">
                      {rupiah(s.originalPrice)}
                    </span>
                  </p>
                </div>
                <Badge>★ {s.rating}</Badge>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
