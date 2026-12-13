import {
  createSupabaseServerClient,
  extractBearerToken,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import { mapOrderRow } from '@/lib/supabase/mappers';

const ALLOWED_STATUSES = ['confirmed', 'ready', 'picked_up'];

export async function GET(request, { params }) {
  const { id } = await params;

  if (!isSupabaseServerConfigured()) {
    return Response.json({ order: null, source: 'fallback' });
  }

  try {
    const token = extractBearerToken(request);
    const supabase = createSupabaseServerClient(token);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error || !data) {
      return Response.json({ order: null, source: 'fallback', note: error?.message });
    }

    return Response.json({ order: mapOrderRow(data), source: 'supabase' });
  } catch {
    return Response.json({ order: null, source: 'fallback' });
  }
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const nextStatus = body?.status;
  if (!ALLOWED_STATUSES.includes(nextStatus)) {
    return Response.json({ error: 'Status pesanan tidak valid.' }, { status: 400 });
  }

  if (!isSupabaseServerConfigured()) {
    return Response.json({ ok: true, status: nextStatus, source: 'fallback' });
  }

  try {
    const token = extractBearerToken(request);
    const supabase = createSupabaseServerClient(token);
    const { data, error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      return Response.json({
        ok: true,
        status: nextStatus,
        source: 'fallback',
        warning: error.message,
      });
    }

    return Response.json({
      ok: true,
      order: data ? mapOrderRow(data) : null,
      status: nextStatus,
      source: 'supabase',
    });
  } catch (err) {
    return Response.json({
      ok: true,
      status: nextStatus,
      source: 'fallback',
      warning: err?.message,
    });
  }
}
