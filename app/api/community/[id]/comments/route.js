import {
  createSupabaseServerClient,
  extractBearerToken,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';

export async function POST(request, { params }) {
  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const text = (body?.text || '').trim();
  if (!text) {
    return Response.json({ error: 'Komentar tidak boleh kosong.' }, { status: 400 });
  }

  if (!isSupabaseServerConfigured()) {
    return Response.json({ comment: null, source: 'fallback' });
  }

  try {
    const token = extractBearerToken(request);
    const supabase = createSupabaseServerClient(token);

    let userId = null;
    if (token) {
      const { data: userData } = await supabase.auth.getUser(token);
      userId = userData?.user?.id || null;
    }

    const { data, error } = await supabase
      .from('community_comments')
      .insert({
        post_id: Number(id),
        user_id: userId,
        author: (body?.author || 'Pengguna').trim(),
        text,
      })
      .select()
      .single();

    if (error || !data) {
      return Response.json({ comment: null, source: 'fallback', warning: error?.message });
    }

    return Response.json(
      {
        comment: {
          id: data.id,
          author: data.author,
          time: 'Baru saja',
          text: data.text,
        },
        source: 'supabase',
      },
      { status: 201 }
    );
  } catch {
    return Response.json({ comment: null, source: 'fallback' });
  }
}
