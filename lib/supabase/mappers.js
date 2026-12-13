export function mapStoreRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    category: row.category,
    distanceKm: Number(row.distance_km),
    pickup: row.pickup,
    rating: Number(row.rating),
    price: Number(row.price),
    originalPrice: Number(row.original_price),
    location: row.location,
    image: row.image,
    bagName: row.bag_name,
    description: row.description,
    slot: Number(row.slot),
  };
}

export function mapOrderRow(row) {
  return {
    id: row.id,
    storeId: row.store_id ? String(row.store_id) : '1',
    storeName: row.store_name,
    category: row.category,
    image: row.image,
    bagName: row.bag_name,
    location: row.location,
    pickupWindow: row.pickup_window,
    originalPrice: Number(row.original_price),
    discountPrice: Number(row.discount_price),
    quantity: Number(row.quantity),
    totalPay: Number(row.total_pay),
    savedMoney: Number(row.saved_money),
    totalCo2: String(row.total_co2),
    paymentMethod: row.payment_method,
    customerName: row.customer_name,
    customerEmail: row.customer_email || '',
    status: row.status,
    createdAt: row.created_at
      ? new Date(row.created_at).toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '',
  };
}

export function formatRelativeTime(isoDate) {
  if (!isoDate) return 'Baru saja';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} hari lalu`;
}
