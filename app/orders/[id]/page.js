'use client';

import { Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Card from '@/components/Card';
import Badge from '@/components/Badge';
import Button from '@/components/Button';
import { stores } from '@/data/stores';

const ORDER_EVENT = 'savebite-order-change';

const STATUS_STEPS = [
  { key: 'confirmed', label: 'Confirmed', desc: 'Pesanan dikonfirmasi toko' },
  { key: 'ready', label: 'Ready', desc: 'Surprise Bag siap diambil' },
  { key: 'picked_up', label: 'Picked Up', desc: 'Pesanan telah diambil' },
];

const rupiah = (n) => `Rp${Number(n || 0).toLocaleString('id-ID')}`;

function createFallbackOrder(orderId) {
  return {
    id: orderId,
    storeId: '1',
    storeName: 'Artisan Bakery Co.',
    location: 'Kebayoran Baru, Jakarta Selatan',
    bagName: 'Surprise Bag Roti',
    quantity: 1,
    totalPay: 25000,
    savedMoney: 50000,
    totalCo2: '0.8',
    pickupWindow: '17.00 - 20.00',
    paymentMethod: 'QRIS',
    status: 'confirmed',
    createdAt: '12 Mar 2026, 19:45',
  };
}

function subscribeOrder(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener(ORDER_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(ORDER_EVENT, callback);
  };
}

function getServerOrderSnapshot() {
  return '__SSR__';
}

function parseOrder(raw, orderId) {
  if (!raw || raw === '__SSR__') return createFallbackOrder(orderId);
  try {
    return { ...createFallbackOrder(orderId), ...JSON.parse(raw) };
  } catch {
    return createFallbackOrder(orderId);
  }
}

function FallbackQrSvg({ value }) {
  const size = 21;
  const cells = [];

  const isFinder = (r, c, top, left) => {
    const dr = r - top;
    const dc = c - left;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };

  let seed = 0;
  for (let i = 0; i < value.length; i += 1) {
    seed = (seed * 31 + value.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const f1 = isFinder(r, c, 0, 0);
      const f2 = isFinder(r, c, 0, size - 7);
      const f3 = isFinder(r, c, size - 7, 0);
      const finder = f1 ?? f2 ?? f3;
      const filled =
        finder !== null
          ? finder
          : ((seed ^ (r * 37 + c * 17 + r * c)) % 3) === 0;
      if (filled) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c}
            y={r}
            width={1}
            height={1}
            fill="#1A1A1A"
          />
        );
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto h-40 w-40"
      role="img"
      aria-label={`Kode QR ${value}`}
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {cells}
    </svg>
  );
}

function OrderTrackingContent() {
  const params = useParams();
  const rawParamId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const orderId = rawParamId || 'SB-98231';

  const rawOrder = useSyncExternalStore(
    subscribeOrder,
    () =>
      typeof window === 'undefined'
        ? '__SSR__'
        : localStorage.getItem(`order_${orderId}`),
    getServerOrderSnapshot
  );

  const [qrFailed, setQrFailed] = useState(false);

  // Sinkronkan data pesanan terbaru dari Supabase via API Route
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/orders/${encodeURIComponent(orderId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.order) return;
        localStorage.setItem(`order_${orderId}`, JSON.stringify(json.order));
        window.dispatchEvent(new Event(ORDER_EVENT));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const order = parseOrder(rawOrder, orderId);
  const matchedStore = stores.find(
    (s) =>
      String(s.id) === String(order.storeId) ||
      s.name.toLowerCase() === String(order.storeName).toLowerCase()
  );
  const storeImage =
    order.image || matchedStore?.image || '/images/stores/artisan-bakery.jpg';
  const currentStatus = order.status || 'confirmed';
  const activeIndex = Math.max(
    0,
    STATUS_STEPS.findIndex((s) => s.key === currentStatus)
  );
  const qrPayload = `SAVEBITE-${order.id}`;

  const persistStatus = (nextStatus) => {
    const updatedOrder = { ...order, status: nextStatus };
    localStorage.setItem(`order_${orderId}`, JSON.stringify(updatedOrder));

    try {
      const listRaw = localStorage.getItem('savebite_orders');
      if (listRaw) {
        const list = JSON.parse(listRaw);
        if (Array.isArray(list)) {
          const nextList = list.map((item) =>
            item.id === orderId ? updatedOrder : item
          );
          localStorage.setItem('savebite_orders', JSON.stringify(nextList));
        }
      }
    } catch {
      // Abaikan jika riwayat sebelumnya tidak valid
    }

    window.dispatchEvent(new Event(ORDER_EVENT));

    fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    }).catch(() => {});
  };

  const handleNextStatus = () => {
    if (activeIndex < STATUS_STEPS.length - 1) {
      persistStatus(STATUS_STEPS[activeIndex + 1].key);
    }
  };

  return (
    <main className="min-h-screen bg-cream pb-10">
      {/* Header Sticky */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-5 py-3.5 backdrop-blur-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Kembali ke Beranda"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink hover:bg-mint/50"
          >
            ←
          </Link>
          <h1 className="text-base font-bold text-ink">Detail Pesanan</h1>
        </div>
        <Badge>{currentStatus === 'picked_up' ? 'Selesai' : 'Aktif'}</Badge>
      </header>

      {/* Banner foto toko ala preview desain Figma halaman 6 */}
      <div className="relative h-44 w-full overflow-hidden bg-mint">
        <Image
          src={storeImage}
          alt={order.storeName}
          fill
          unoptimized
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
        <p className="absolute left-5 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-brand-dark shadow-xs">
          {order.customerName
            ? `Pesanan ${order.customerName}`
            : 'Langkah 4 dari 4 • Ambil di Toko'}
        </p>
      </div>

      <div className="relative z-10 -mt-10 space-y-4 px-5">
        {/* Kartu Info Toko & Nomor Order */}
        <Card className="shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-ink">{order.storeName}</h2>
              <p className="mt-0.5 text-xs text-muted">{order.location}</p>
            </div>
            <span className="rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold text-brand-dark">
              {STATUS_STEPS[activeIndex]?.label || 'Confirmed'}
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
            <span>{order.createdAt}</span>
            <span className="font-mono font-bold text-ink">#{order.id}</span>
          </div>
        </Card>

        {/* Kartu Dampak Kamu (Sesuai Desain Figma) */}
        <section>
          <h3 className="mb-2.5 text-sm font-bold text-ink">Dampak Kamu</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-impact bg-impact/45 p-4 text-center">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-base">
                🌿
              </span>
              <p className="mt-1.5 text-xl font-extrabold text-brand-dark">
                {order.totalCo2}kg
              </p>
              <p className="mt-0.5 text-xs font-medium text-brand-dark">
                CO₂ Terselamatkan
              </p>
            </div>
            <div className="rounded-2xl border border-impact bg-impact/45 p-4 text-center">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-base">
                🍴
              </span>
              <p className="mt-1.5 text-xl font-extrabold text-brand-dark">
                {order.quantity} Porsi
              </p>
              <p className="mt-0.5 text-xs font-medium text-brand-dark">
                Makanan Diselamatkan
              </p>
            </div>
          </div>
        </section>

        {/* Kartu Kode QR Pengambilan */}
        <Card className="border-2 border-dashed border-brand-light bg-white text-center">
          <p className="mb-1 text-xs font-semibold text-brand-dark">
            Tunjukkan Kode QR ke Kasir Toko
          </p>
          <p className="mb-4 text-[11px] text-muted">
            Jam pengambilan: {order.pickupWindow} WIB
          </p>

          <div className="inline-block rounded-2xl border border-line bg-white p-3 shadow-xs">
            {qrFailed ? (
              <FallbackQrSvg value={qrPayload} />
            ) : (
              <Image
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                  qrPayload
                )}`}
                alt={`QR Code ${order.id}`}
                width={160}
                height={160}
                unoptimized
                onError={() => setQrFailed(true)}
                className="mx-auto h-40 w-40"
              />
            )}
          </div>

          <p className="mt-3 font-mono text-sm font-bold tracking-wider text-ink">
            #{order.id}
          </p>
        </Card>

        {/* Order Tracking Stepper (FR-08) */}
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-ink">Status Pesanan</h3>
            {activeIndex < STATUS_STEPS.length - 1 && (
              <button
                type="button"
                onClick={handleNextStatus}
                className="rounded-lg bg-cream px-2.5 py-1 text-[11px] font-semibold text-brand-dark hover:bg-mint"
              >
                Simulasi Tahap Berikutnya →
              </button>
            )}
          </div>

          <div className="space-y-4">
            {STATUS_STEPS.map((step, index) => {
              const isCompleted = index <= activeIndex;
              return (
                <div key={step.key} className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isCompleted
                        ? 'bg-brand text-white'
                        : 'bg-line text-muted'
                    }`}
                  >
                    {isCompleted ? '✓' : index + 1}
                  </div>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        isCompleted ? 'text-ink' : 'text-muted'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-xs text-muted">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Rincian Pesanan */}
        <Card className="space-y-2 text-sm">
          <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
            Rincian Pesanan
          </h3>
          <div className="flex justify-between py-1">
            <span className="text-ink">
              {order.quantity}x {order.bagName}
            </span>
            <span className="font-semibold text-ink">
              {rupiah(order.totalPay)}
            </span>
          </div>
          {order.paymentMethod && (
            <div className="flex justify-between text-xs text-muted">
              <span>Metode Pembayaran</span>
              <span className="font-medium text-ink">
                {order.paymentMethod}
              </span>
            </div>
          )}
          {order.savedMoney > 0 && (
            <div className="flex justify-between border-t border-line pt-2 text-xs">
              <span className="text-muted">Total Uang Dihemat</span>
              <span className="font-semibold text-brand">
                {rupiah(order.savedMoney)}
              </span>
            </div>
          )}
        </Card>

        {/* Aksi Terhubung ke Halaman Lain */}
        <div className="space-y-2.5 pt-1">
          <Link href="/community" className="block">
            <Button className="w-full rounded-xl">
              {currentStatus === 'picked_up'
                ? 'Bagikan Pengalaman ke Community'
                : 'Lihat Cerita di Community'}
            </Button>
          </Link>
          <div className="grid grid-cols-2 gap-2.5">
            <Link href="/explore" className="block">
              <Button variant="secondary" className="w-full rounded-xl py-2.5">
                Cari Toko Lain
              </Button>
            </Link>
            <Link href="/" className="block">
              <Button variant="secondary" className="w-full rounded-xl py-2.5">
                Ke Beranda
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-8 text-sm text-muted">
          Memuat detail pesanan...
        </div>
      }
    >
      <OrderTrackingContent />
    </Suspense>
  );
}
