import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';

export async function POST(request, { params }) {
  const { id } = await params;
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  if (!isSupabaseServerConfigured()) {
    return Response.json({ ok: true, source: 'fallback' });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data: current } = await supabase
      .from('community_posts')
      .select('likes')
      .eq('id', Number(id))
      .maybeSingle();

    if (!current) {
      return Response.json({ ok: false, source: 'fallback' });
    }

    const delta = body?.liked ? 1 : -1;
    const nextLikes = Math.max(0, Number(current.likes || 0) + delta);

    const { error } = await supabase
      .from('community_posts')
      .update({ likes: nextLikes })
      .eq('id', Number(id));

    if (error) {
      return Response.json({ ok: false, source: 'fallback', warning: error.message });
    }

    return Response.json({ ok: true, likes: nextLikes, source: 'supabase' });
  } catch {
    return Response.json({ ok: false, source: 'fallback' });
  }
}
