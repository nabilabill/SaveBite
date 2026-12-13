'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

const STATUS_STEPS = [
  { key: 'confirmed', label: 'Confirmed', desc: 'Pesanan dikonfirmasi toko' },
  { key: 'ready', label: 'Ready', desc: 'Surprise Bag siap diambil' },
  { key: 'picked_up', label: 'Picked Up', desc: 'Pesanan telah diambil' },
];

export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id || 'SB-98231';

  const [order, setOrder] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('confirmed');

  useEffect(() => {
    const saved = localStorage.getItem(`order_${orderId}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setOrder(parsed);
      setCurrentStatus(parsed.status || 'confirmed');
    } else {
      // Fallback default sesuai preview desain Figma jika dibuka langsung via URL
      setOrder({
        id: orderId,
        storeName: 'Artisan Bakery Co.',
        location: 'Kebayoran Baru, Jakarta Selatan',
        bagName: 'Surprise Bag: Pastry',
        quantity: 1,
        totalPay: 25000,
        totalCo2: '0.8',
        pickupWindow: '17.00 - 20.00 WIB',
        createdAt: '12 Mar 2026, 19:45',
      });
    }
  }, [orderId]);

  if (!order) return null;

  const activeIndex = STATUS_STEPS.findIndex((s) => s.key === currentStatus);

  const handleNextStatus = () => {
    if (activeIndex < STATUS_STEPS.length - 1) {
      setCurrentStatus(STATUS_STEPS[activeIndex + 1].key);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F5] pb-10">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/')}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-700"
            >
              ←
            </button>
            <h1 className="font-bold text-base text-gray-900">Detail Pesanan</h1>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534]">
            {currentStatus === 'picked_up' ? 'Selesai' : 'Aktif'}
          </span>
        </div>

        <div className="p-4 space-y-5">
          {/* Kartu Info Toko & Nomor Order */}
          <div className="p-4 rounded-2xl border border-gray-100 shadow-xs bg-white">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-bold text-lg text-gray-900">{order.storeName}</h2>
                <p className="text-xs text-gray-500 mt-0.5">{order.location}</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
              <span>📅 {order.createdAt}</span>
              <span className="font-mono font-bold text-gray-800">#{order.id}</span>
            </div>
          </div>

          {/* Kartu Kode QR Pengambilan */}
          <div className="p-5 rounded-2xl border-2 border-dashed border-[#A7F3D0] bg-[#F0FDF4]/60 text-center">
            <p className="text-xs font-semibold text-[#1B4332] mb-1">
              Tunjukkan Kode QR ke Kasir Toko
            </p>
            <p className="text-[11px] text-gray-500 mb-4">
              Jam pengambilan: {order.pickupWindow}
            </p>

            <div className="inline-block p-3 bg-white rounded-2xl shadow-xs border border-gray-100">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                  `SAVEBITE-${order.id}`
                )}`}
                alt={`QR Code ${order.id}`}
                className="w-40 h-40 mx-auto"
              />
            </div>

            <p className="mt-3 font-mono text-sm font-bold tracking-wider text-gray-800">
              #{order.id}
            </p>
          </div>

          {/* Order Tracking Stepper (FR-08) */}
          <div className="p-4 rounded-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-sm text-gray-900">Status Pesanan</h3>
              {activeIndex < STATUS_STEPS.length - 1 && (
                <button
                  onClick={handleNextStatus}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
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
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        isCompleted
                          ? 'bg-[#1B4332] text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {isCompleted ? '✓' : index + 1}
                    </div>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          isCompleted ? 'text-gray-900' : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-gray-500">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kartu Dampak Kamu (Sesuai Desain Figma) */}
          <div>
            <h3 className="font-bold text-sm text-gray-900 mb-2.5">Dampak Kamu</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[#86EFAC]/40 border border-[#86EFAC]">
                <p className="text-xl font-extrabold text-[#14532D] mt-1">
                  {order.totalCo2}kg
                </p>
                <p className="text-xs text-[#166534] font-medium mt-0.5">
                  CO₂ Terselamatkan
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#86EFAC]/40 border border-[#86EFAC]">
                <p className="text-xl font-extrabold text-[#14532D] mt-1">
                  {order.quantity} Porsi
                </p>
                <p className="text-xs text-[#166534] font-medium mt-0.5">
                  Makanan Diselamatkan
                </p>
              </div>
            </div>
          </div>

          {/* Rincian Pesanan */}
          <div className="p-4 rounded-2xl border border-gray-100 text-sm">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Rincian Pesanan
            </h3>
            <div className="flex justify-between py-1">
              <span className="text-gray-700">
                {order.quantity}x {order.bagName}
              </span>
              <span className="font-semibold text-gray-900">
                Rp{order.totalPay.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}