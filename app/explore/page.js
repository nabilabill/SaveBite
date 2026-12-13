'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Card from '@/components/Card';
import Badge from '@/components/Badge';
import SearchBar from '@/components/SearchBar';
import { stores as fallbackStores } from '@/data/stores';

const rupiah = (n) => `Rp${n.toLocaleString('id-ID')}`;

const kategoriList = [
  { label: 'Semua', value: 'Semua' },
  { label: 'Roti & Kue', value: 'Roti & Kue' },
  { label: 'Makanan', value: 'Makanan' },
  { label: 'Minuman', value: 'Minuman' },
];
const jarakList = [
  { label: 'Semua', value: Infinity },
  { label: 'Maks 1 km', value: 1 },
  { label: 'Maks 3 km', value: 3 },
  { label: 'Maks 5 km', value: 5 },
];
const hargaList = [
  { label: 'Semua', value: Infinity },
  { label: 'Maks Rp15rb', value: 15000 },
  { label: 'Maks Rp20rb', value: 20000 },
  { label: 'Maks Rp25rb', value: 25000 },
];
const ratingList = [
  { label: 'Semua', value: 0 },
  { label: '4,5 ke atas', value: 4.5 },
  { label: '4,8 ke atas', value: 4.8 },
];

function Chips({ options, value, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          onClick={() => onChange(o)}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            value.label === o.label
              ? 'bg-brand-dark text-white'
              : 'border border-line bg-white text-muted hover:border-brand-light'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [storeList, setStoreList] = useState(fallbackStores);
  const [q, setQ] = useState(initialQuery);
  const [kategori, setKategori] = useState(kategoriList[0]);
  const [jarak, setJarak] = useState(jarakList[0]);
  const [harga, setHarga] = useState(hargaList[0]);
  const [rating, setRating] = useState(ratingList[0]);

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

  const hasil = storeList.filter(
    (s) =>
      (s.name.toLowerCase().includes(q.toLowerCase()) ||
        s.category.toLowerCase().includes(q.toLowerCase())) &&
      (kategori.value === 'Semua' || s.category === kategori.value) &&
      s.distanceKm <= jarak.value &&
      s.price <= harga.value &&
      s.rating >= rating.value
  );

  return (
    <main className="px-5 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark">Explore</h1>
          <p className="text-xs text-muted">
            Temukan toko mitra & Surprise Bag di sekitarmu
          </p>
        </div>
        <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-brand-dark">
          {hasil.length} toko
        </span>
      </div>

      <div className="mt-4">
        <SearchBar value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">
        Kategori
      </p>
      <Chips options={kategoriList} value={kategori} onChange={setKategori} />
      <p className="mb-2 mt-3 text-xs font-bold uppercase tracking-wide text-muted">
        Jarak
      </p>
      <Chips options={jarakList} value={jarak} onChange={setJarak} />
      <p className="mb-2 mt-3 text-xs font-bold uppercase tracking-wide text-muted">
        Harga
      </p>
      <Chips options={hargaList} value={harga} onChange={setHarga} />
      <p className="mb-2 mt-3 text-xs font-bold uppercase tracking-wide text-muted">
        Rating
      </p>
      <Chips options={ratingList} value={rating} onChange={setRating} />

      <div className="mt-5 space-y-3">
        {hasil.map((s) => (
          <Link key={s.id} href={`/store/${s.id}`} className="block">
            <Card className="flex items-center gap-3 p-3 transition hover:border-brand-light">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-mint">
                <Image
                  src={s.image}
                  alt={s.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold text-ink">{s.name}</h3>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {s.category} | {String(s.distanceKm).replace('.', ',')} km |{' '}
                  {s.pickup}
                </p>
                <p className="mt-1.5 text-sm">
                  <span className="font-bold text-brand-dark">
                    {rupiah(s.price)}
                  </span>{' '}
                  <span className="text-xs text-muted line-through">
                    {rupiah(s.originalPrice)}
                  </span>
                </p>
              </div>
              <Badge>★ {s.rating}</Badge>
            </Card>
          </Link>
        ))}
        {hasil.length === 0 && (
          <Card className="py-8 text-center text-sm text-muted">
            Toko tidak ditemukan. Coba ubah pencarian atau filter.
          </Card>
        )}
      </div>
    </main>
  );
}

export default function Explore() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-8 text-sm text-muted">Memuat Explore...</div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
