import {
  createSupabaseServerClient,
  extractBearerToken,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import { mapOrderRow } from '@/lib/supabase/mappers';

export async function GET(request) {
  if (!isSupabaseServerConfigured()) {
    return Response.json({ orders: [], source: 'fallback' });
  }

  try {
    const token = extractBearerToken(request);
    const supabase = createSupabaseServerClient(token);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      return Response.json({ orders: [], source: 'fallback', error: error.message });
    }

    return Response.json({
      orders: (data || []).map(mapOrderRow),
      source: 'supabase',
    });
  } catch (err) {
    return Response.json(
      { orders: [], source: 'fallback', error: err?.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const orderId =
    body?.id || `SB-${Math.floor(10000 + Math.random() * 90000)}`;

  if (!isSupabaseServerConfigured()) {
    return Response.json({
      order: { ...body, id: orderId, status: body?.status || 'confirmed' },
      source: 'fallback',
    });
  }

  try {
    const token = extractBearerToken(request);
    const supabase = createSupabaseServerClient(token);

    let userId = null;
    if (token) {
      const { data: userData } = await supabase.auth.getUser(token);
      userId = userData?.user?.id || null;
    }

    const numericStoreId = Number(body.storeId);
    const insertRow = {
      id: orderId,
      user_id: userId,
      store_id: Number.isFinite(numericStoreId) ? numericStoreId : null,
      store_name: body.storeName || 'Artisan Bakery Co.',
      category: body.category || 'Surprise Bag',
      image: body.image || '/images/stores/artisan-bakery.jpg',
      bag_name: body.bagName || 'Surprise Bag',
      location: body.location || '',
      pickup_window: body.pickupWindow || '17.00 - 20.00',
      original_price: Number(body.originalPrice || 0),
      discount_price: Number(body.discountPrice || 0),
      quantity: Math.max(1, Number(body.quantity || 1)),
      total_pay: Number(body.totalPay || 0),
      saved_money: Number(body.savedMoney || 0),
      total_co2: String(body.totalCo2 || '0.8'),
      payment_method: body.paymentMethod || 'QRIS',
      customer_name: body.customerName || 'Tamu SaveBite',
      customer_email: body.customerEmail || '',
      status: 'confirmed',
    };

    const { data, error } = await supabase
      .from('orders')
      .insert(insertRow)
      .select()
      .single();

    if (error) {
      return Response.json(
        {
          order: { ...body, id: orderId, status: 'confirmed' },
          source: 'fallback',
          warning: error.message,
        },
        { status: 201 }
      );
    }

    return Response.json(
      { order: mapOrderRow(data), source: 'supabase' },
      { status: 201 }
    );
  } catch (err) {
    return Response.json(
      {
        order: { ...body, id: orderId, status: 'confirmed' },
        source: 'fallback',
        warning: err?.message,
      },
      { status: 201 }
    );
  }
}
