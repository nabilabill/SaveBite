'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { stores, bags } from '@/data/store';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Mendukung ?id=1 maupun ?storeId=1 / ?bagId=1
  const rawId =
    searchParams.get('id') ||
    searchParams.get('storeId') ||
    searchParams.get('bagId') ||
    '1';
  const numericId = Number(rawId);

  const matchedStore =
    stores.find((item) => item.id === numericId) || stores[0];
  const matchedBag = bags.find((item) => item.id === numericId);

  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [isProcessing, setIsProcessing] = useState(false);

  const orderItem = {
    storeId: matchedStore.id,
    storeName: matchedStore.name,
    category: matchedStore.category || 'Surprise Bag',
    bagName: `Surprise Bag - ${matchedStore.category || matchedStore.name}`,
    location:
      matchedStore.location ||
      `Jarak ${matchedStore.distance || `${matchedStore.distanceKm} km`}`,
    pickupWindow: matchedBag?.pickup || matchedStore.pickup,
    originalPrice: matchedBag?.originalPrice || matchedStore.originalPrice || 50000,
    discountPrice: matchedBag?.price || matchedStore.price || 20000,
    co2PerBag: 0.8,
  };

  const totalPay = orderItem.discountPrice * quantity;
  const totalSavedMoney =
    (orderItem.originalPrice - orderItem.discountPrice) * quantity;
  const totalCo2 = (orderItem.co2PerBag * quantity).toFixed(1);

  const handleConfirmOrder = () => {
    setIsProcessing(true);
    const randomCode = Math.floor(10000 + Math.random() * 90000);
    const orderId = `SB-${randomCode}`;

    const orderData = {
      id: orderId,
      ...orderItem,
      quantity,
      totalPay,
      totalCo2,
      paymentMethod,
      status: 'confirmed',
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    localStorage.setItem(`order_${orderId}`, JSON.stringify(orderData));
    localStorage.setItem('savebite_last_order_id', orderId);

    setTimeout(() => {
      router.push(`/orders/${orderId}`);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F5] pb-24">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-sm">
        {/* Top Bar */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-700"
          >
            ←
          </button>
          <h1 className="font-bold text-base text-gray-900">Checkout Pesanan</h1>
        </div>

        <div className="p-4 space-y-5">
          {/* Info Toko & Waktu Ambil */}
          <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/60">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-gray-900 text-base">
                {orderItem.storeName}
              </h2>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B4332]">
                {orderItem.category}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">{orderItem.location}</p>
            <div className="mt-3 pt-3 border-t border-gray-200/70 flex justify-between text-xs">
              <span className="text-gray-500">Jadwal Pengambilan</span>
              <span className="font-semibold text-[#1B4332]">
                {orderItem.pickupWindow}
              </span>
            </div>
          </div>

          {/* Ringkasan Surprise Bag */}
          <div className="p-4 rounded-2xl border border-gray-100">
            <div className="flex justify-between items-start gap-3">
              <div>
                <h3 className="font-semibold text-sm text-gray-900">
                  {orderItem.bagName}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs line-through text-gray-400">
                    Rp{orderItem.originalPrice.toLocaleString('id-ID')}
                  </span>
                  <span className="text-sm font-bold text-[#1B4332]">
                    Rp{orderItem.discountPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Pengatur Jumlah */}
              <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-2.5 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-gray-700 font-bold px-1"
                >
                  -
                </button>
                <span className="text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(5, quantity + 1))}
                  className="text-[#1B4332] font-bold px-1"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Estimasi Dampak */}
          <div className="p-4 rounded-2xl bg-[#E8F5E9] border border-[#C8E6C9]">
            <p className="text-xs font-semibold text-[#1B4332] mb-2">
              Estimasi Dampak Penyelamatanmu
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/80 p-2.5 rounded-xl">
                <p className="text-sm font-bold text-[#2E7D32]">{totalCo2} kg CO₂</p>
                <p className="text-[11px] text-gray-600">Emisi dicegah</p>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl">
                <p className="text-sm font-bold text-[#2E7D32]">
                  Rp{totalSavedMoney.toLocaleString('id-ID')}
                </p>
                <p className="text-[11px] text-gray-600">Uang dihemat</p>
              </div>
            </div>
          </div>

          {/* Metode Pembayaran */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2.5">
              Metode Pembayaran
            </h3>
            <div className="space-y-2">
              {['QRIS', 'GoPay / DANA', 'Bayar di Toko (Cash)'].map((method) => (
                <label
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                    paymentMethod === method
                      ? 'border-[#1B4332] bg-[#F1F8F4]'
                      : 'border-gray-200'
                  }`}
                >
                  <span className="text-sm font-medium text-gray-800">
                    {method}
                  </span>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="accent-[#1B4332]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Rincian Total */}
          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal ({quantity} Surprise Bag)</span>
              <span>Rp{totalPay.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Biaya Layanan</span>
              <span className="text-[#2E7D32] font-medium">Gratis</span>
            </div>
            <div className="flex justify-between font-bold text-base text-gray-900 pt-2 border-t border-gray-100">
              <span>Total Pembayaran</span>
              <span className="text-[#1B4332]">
                Rp{totalPay.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>

        {/* Tombol Bayar Fixed Bottom */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 max-w-md mx-auto">
          <button
            type="button"
            onClick={handleConfirmOrder}
            disabled={isProcessing}
            className="w-full py-3.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-semibold text-sm rounded-xl transition disabled:opacity-60"
          >
            {isProcessing
              ? 'Memproses Pesanan...'
              : `Bayar Sekarang • Rp${totalPay.toLocaleString('id-ID')}`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm">Memuat checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}