import { stores as fallbackStores } from '@/data/stores';
import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import { mapStoreRow } from '@/lib/supabase/mappers';

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return Response.json({ stores: fallbackStores, source: 'fallback' });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .order('id', { ascending: true });

    if (error || !data || data.length === 0) {
      return Response.json({
        stores: fallbackStores,
        source: 'fallback',
        note: error?.message,
      });
    }

    return Response.json({
      stores: data.map(mapStoreRow),
      source: 'supabase',
    });
  } catch {
    return Response.json({ stores: fallbackStores, source: 'fallback' });
  }
}
