'use client';

import { Suspense, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Card from '@/components/Card';
import Badge from '@/components/Badge';
import Button from '@/components/Button';
import { stores as catalogStores, bags as catalogBags } from '@/data/stores';
import { toko as dummyStores, bags as dummyBags } from '@/components/store/dummy';

const USER_STORAGE_KEY = 'savebite_user';

const PAYMENT_METHODS = [
  { id: 'QRIS', label: 'QRIS', desc: 'Scan QR dari semua e-wallet & m-banking' },
  { id: 'GoPay / DANA', label: 'GoPay / DANA', desc: 'Pembayaran instan dompet digital' },
  {
    id: 'Bayar di Toko (Cash)',
    label: 'Bayar di Toko (Cash)',
    desc: 'Bayar langsung saat scan QR pengambilan',
  },
];

const rupiah = (n) => `Rp${Number(n || 0).toLocaleString('id-ID')}`;

function subscribeUser(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getUserSnapshot() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(USER_STORAGE_KEY);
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

function generateOrderId() {
  const randomCode = Math.floor(10000 + Math.random() * 90000);
  return `SB-${randomCode}`;
}

function resolveCheckoutItem(searchParams) {
  const bagParam = searchParams.get('bag') || searchParams.get('bagId');
  const storeParam = searchParams.get('storeId') || searchParams.get('id');
  const rawId = bagParam || storeParam || '1';
  const numericId = Number(rawId);

  // 1. Prioritaskan kecocokan bag dari Detail Bag (/bag/[id] mengirim ?bag=1)
  const matchedDummyBag = bagParam
    ? dummyBags.find((item) => String(item.id) === String(bagParam))
    : dummyBags.find((item) => String(item.tokoId) === String(rawId));

  const targetStoreId = matchedDummyBag?.tokoId || rawId;
  const matchedDummyStore = dummyStores.find(
    (item) => String(item.id) === String(targetStoreId)
  );

  // 2. Lengkapi dari katalog utama data/stores.js (Home & Explore)
  const matchedCatalogBag = catalogBags.find(
    (item) => String(item.id) === String(rawId)
  );
  const matchedCatalogStore =
    catalogStores.find(
      (item) =>
        item.id === Number(targetStoreId) || item.id === numericId
    ) || catalogStores[0];

  const storeName =
    matchedDummyStore?.nama ||
    matchedCatalogBag?.name ||
    matchedCatalogStore.name;

  const category = matchedCatalogStore?.category || 'Surprise Bag';

  const distanceText = matchedDummyStore?.jarak
    ? matchedDummyStore.jarak
    : matchedCatalogBag?.distance
      ? matchedCatalogBag.distance
      : `${String(matchedCatalogStore.distanceKm).replace('.', ',')} km`;

  const location =
    matchedDummyStore?.alamat || `Jarak ${distanceText} dari lokasimu`;

  const pickupWindow =
    matchedDummyBag?.pickup ||
    matchedCatalogBag?.pickup ||
    matchedCatalogStore.pickup;

  const originalPrice =
    matchedDummyBag?.hargaAsli ||
    matchedCatalogBag?.originalPrice ||
    matchedCatalogStore.originalPrice ||
    50000;

  const discountPrice =
    matchedDummyBag?.harga ||
    matchedCatalogBag?.price ||
    matchedCatalogStore.price ||
    20000;

  return {
    storeId: String(matchedDummyStore?.id || matchedCatalogStore.id),
    bagId: String(matchedDummyBag?.id || matchedCatalogBag?.id || rawId),
    storeName,
    category,
    image:
      matchedDummyBag?.image ||
      matchedDummyStore?.image ||
      matchedCatalogBag?.image ||
      matchedCatalogStore.image ||
      '/images/stores/artisan-bakery.jpg',
    bagName: matchedDummyBag?.nama || `Surprise Bag - ${category}`,
    bagDescription:
      matchedDummyBag?.isi ||
      'Paket makanan layak konsumsi pilihan toko hari ini.',
    location,
    pickupWindow,
    originalPrice,
    discountPrice,
    maxSlot: matchedDummyBag?.slot || 5,
    co2PerBag: 0.8,
  };
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawUser = useSyncExternalStore(
    subscribeUser,
    getUserSnapshot,
    getServerUserSnapshot
  );
  const activeUser = parseUser(rawUser);

  const orderItem = resolveCheckoutItem(searchParams);

  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [isProcessing, setIsProcessing] = useState(false);

  const totalPay = orderItem.discountPrice * quantity;
  const totalSavedMoney =
    Math.max(0, orderItem.originalPrice - orderItem.discountPrice) * quantity;
  const totalCo2 = (orderItem.co2PerBag * quantity).toFixed(1);

  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(
    `/checkout?bag=${orderItem.bagId}`
  )}`;

  const handleConfirmOrder = async () => {
    setIsProcessing(true);
    const orderId = generateOrderId();

    const orderData = {
      id: orderId,
      storeId: orderItem.storeId,
      bagId: orderItem.bagId,
      storeName: orderItem.storeName,
      category: orderItem.category,
      image: orderItem.image,
      bagName: orderItem.bagName,
      bagDescription: orderItem.bagDescription,
      location: orderItem.location,
      pickupWindow: orderItem.pickupWindow,
      originalPrice: orderItem.originalPrice,
      discountPrice: orderItem.discountPrice,
      quantity,
      totalPay,
      savedMoney: totalSavedMoney,
      totalCo2,
      paymentMethod,
      customerName: activeUser?.name || 'Tamu SaveBite',
      customerEmail: activeUser?.email || '',
      status: 'confirmed',
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    let savedOrder = orderData;
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (activeUser?.accessToken) {
        headers.Authorization = `Bearer ${activeUser.accessToken}`;
      }
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify(orderData),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.order) {
          savedOrder = { ...orderData, ...json.order };
        }
      }
    } catch {
      // Tetap lanjutkan simpan di localStorage jika offline
    }

    localStorage.setItem(`order_${orderId}`, JSON.stringify(savedOrder));
    localStorage.setItem('savebite_last_order_id', orderId);

    try {
      const existingRaw = localStorage.getItem('savebite_orders');
      const existingList = existingRaw ? JSON.parse(existingRaw) : [];
      const nextList = Array.isArray(existingList)
        ? [savedOrder, ...existingList.filter((item) => item.id !== orderId)].slice(
            0,
            20
          )
        : [savedOrder];
      localStorage.setItem('savebite_orders', JSON.stringify(nextList));
    } catch {
      // Abaikan jika format riwayat lama korup
    }

    router.push(`/orders/${orderId}`);
  };

  return (
    <main className="min-h-screen bg-cream pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-white/95 px-5 py-3.5 backdrop-blur-xs">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Kembali"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink hover:bg-mint/50"
        >
          ←
        </button>
        <div>
          <h1 className="text-base font-bold text-ink">Checkout Pesanan</h1>
          <p className="text-[11px] text-muted">
            Langkah 3 dari 4 • Konfirmasi & Bayar
          </p>
        </div>
      </header>

      <div className="space-y-4 px-5 pt-4">
        {/* Status Pemesan (terhubung dengan Login) */}
        <Card className="flex items-center justify-between gap-3 p-3.5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted">Pemesan</p>
            <p className="truncate text-sm font-semibold text-ink">
              {activeUser ? activeUser.name : 'Belum masuk akun'}
            </p>
            {activeUser?.email && (
              <p className="truncate text-xs text-muted">{activeUser.email}</p>
            )}
          </div>
          <Link
            href={loginRedirectUrl}
            className="shrink-0 rounded-full border border-brand px-3 py-1.5 text-xs font-semibold text-brand hover:bg-mint/50"
          >
            {activeUser ? 'Ganti Akun' : 'Masuk'}
          </Link>
        </Card>

        {/* Info Toko & Jadwal Pickup */}
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-mint">
                <Image
                  src={orderItem.image}
                  alt={orderItem.storeName}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-ink">
                  {orderItem.storeName}
                </h2>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {orderItem.location}
                </p>
              </div>
            </div>
            <Badge>{orderItem.category}</Badge>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
            <span className="text-muted">Jadwal Pengambilan</span>
            <span className="font-semibold text-brand-dark">
              {orderItem.pickupWindow} WIB
            </span>
          </div>
        </Card>

        {/* Ringkasan Surprise Bag */}
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-ink">
                {orderItem.bagName}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {orderItem.bagDescription}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-muted line-through">
                  {rupiah(orderItem.originalPrice)}
                </span>
                <span className="text-sm font-bold text-brand-dark">
                  {rupiah(orderItem.discountPrice)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Tersisa {orderItem.maxSlot} slot tersedia
              </p>
            </div>

            {/* Pengatur Jumlah */}
            <div className="flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-cream px-2.5 py-1">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-1 font-bold text-ink"
              >
                -
              </button>
              <span className="min-w-4 text-center text-sm font-semibold text-ink">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={() =>
                  setQuantity((q) => Math.min(orderItem.maxSlot, q + 1))
                }
                className="px-1 font-bold text-brand-dark"
              >
                +
              </button>
            </div>
          </div>
        </Card>

        {/* Estimasi Dampak */}
        <div className="rounded-2xl border border-brand-light bg-mint/70 p-4">
          <p className="mb-2.5 text-xs font-semibold text-brand-dark">
            Estimasi Dampak Penyelamatanmu
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/90 p-3">
              <p className="text-sm font-bold text-brand">{totalCo2} kg CO₂</p>
              <p className="text-[11px] text-muted">Emisi dicegah</p>
            </div>
            <div className="rounded-xl bg-white/90 p-3">
              <p className="text-sm font-bold text-brand">
                {rupiah(totalSavedMoney)}
              </p>
              <p className="text-[11px] text-muted">Uang dihemat</p>
            </div>
          </div>
        </div>

        {/* Metode Pembayaran */}
        <section>
          <h3 className="mb-2.5 text-sm font-bold text-ink">
            Metode Pembayaran
          </h3>
          <div className="space-y-2">
            {PAYMENT_METHODS.map((method) => {
              const selected = paymentMethod === method.id;
              return (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                    selected
                      ? 'border-brand bg-mint/40'
                      : 'border-line bg-white hover:border-brand-light'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {method.label}
                    </p>
                    <p className="text-[11px] text-muted">{method.desc}</p>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    checked={selected}
                    onChange={() => setPaymentMethod(method.id)}
                    className="h-4 w-4 accent-brand"
                  />
                </label>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] text-muted">
            Kode QR pengambilan untuk ditunjukkan ke kasir toko akan langsung
            dibuat setelah pesanan dikonfirmasi.
          </p>
        </section>

        {/* Rincian Total */}
        <Card className="space-y-2 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal ({quantity} Surprise Bag)</span>
            <span>{rupiah(totalPay)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Biaya Layanan</span>
            <span className="font-semibold text-brand">Gratis</span>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-ink">
            <span>Total Pembayaran</span>
            <span className="text-brand-dark">{rupiah(totalPay)}</span>
          </div>
        </Card>
      </div>

      {/* Tombol Bayar Fixed Bottom */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md border-t border-line bg-white/95 p-4 backdrop-blur-xs">
        <Button
          type="button"
          onClick={handleConfirmOrder}
          disabled={isProcessing}
          className="w-full rounded-xl py-3.5 disabled:opacity-60"
        >
          {isProcessing
            ? 'Memproses Pesanan...'
            : `Bayar Sekarang • ${rupiah(totalPay)}`}
        </Button>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-8 text-sm text-muted">Memuat checkout...</div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
