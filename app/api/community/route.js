import {
  createSupabaseServerClient,
  extractBearerToken,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import { formatRelativeTime } from '@/lib/supabase/mappers';

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return Response.json({ posts: null, source: 'fallback' });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data: posts, error } = await supabase
      .from('community_posts')
      .select('*, community_comments(*)')
      .order('created_at', { ascending: false });

    if (error || !posts) {
      return Response.json({ posts: null, source: 'fallback', note: error?.message });
    }

    const mapped = posts.map((post) => ({
      id: post.id,
      author: post.author,
      handle: post.handle,
      avatar: post.avatar,
      time: formatRelativeTime(post.created_at),
      following: true,
      title: post.title || '',
      text: post.text,
      image: post.image || '',
      likes: Number(post.likes || 0),
      liked: false,
      comments: (post.community_comments || [])
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        .map((c) => ({
          id: c.id,
          author: c.author,
          time: formatRelativeTime(c.created_at),
          text: c.text,
        })),
    }));

    return Response.json({ posts: mapped, source: 'supabase' });
  } catch {
    return Response.json({ posts: null, source: 'fallback' });
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const text = (body?.text || '').trim();
  if (!text) {
    return Response.json({ error: 'Isi postingan wajib diisi.' }, { status: 400 });
  }

  if (!isSupabaseServerConfigured()) {
    return Response.json({ post: null, source: 'fallback' });
  }

  try {
    const token = extractBearerToken(request);
    const supabase = createSupabaseServerClient(token);

    let userId = null;
    if (token) {
      const { data: userData } = await supabase.auth.getUser(token);
      userId = userData?.user?.id || null;
    }

    const author = (body?.author || 'Pengguna').trim();
    const { data, error } = await supabase
      .from('community_posts')
      .insert({
        user_id: userId,
        author,
        handle:
          body?.handle ||
          `@${author.toLowerCase().replace(/\s+/g, '.')}`,
        avatar: body?.avatar || author.slice(0, 2).toUpperCase(),
        title: (body?.title || '').trim(),
        text,
        image: body?.image || '',
      })
      .select()
      .single();

    if (error || !data) {
      return Response.json({ post: null, source: 'fallback', warning: error?.message });
    }

    return Response.json(
      {
        post: {
          id: data.id,
          author: data.author,
          handle: data.handle,
          avatar: data.avatar,
          time: 'Baru saja',
          following: true,
          title: data.title || '',
          text: data.text,
          image: data.image || '',
          likes: Number(data.likes || 0),
          liked: false,
          comments: [],
        },
        source: 'supabase',
      },
      { status: 201 }
    );
  } catch (err) {
    return Response.json({ post: null, source: 'fallback', warning: err?.message });
  }
}
