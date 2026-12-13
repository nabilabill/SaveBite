import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';

export async function GET() {
  const configured = isSupabaseServerConfigured();
  if (!configured) {
    return Response.json({
      ok: true,
      supabaseConfigured: false,
      connected: false,
      message:
        'Env NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local.',
    });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.from('stores').select('id').limit(1);
    if (error) {
      return Response.json(
        {
          ok: false,
          supabaseConfigured: true,
          connected: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return Response.json({
      ok: true,
      supabaseConfigured: true,
      connected: true,
      message: 'Koneksi Next.js API Routes ke Supabase PostgreSQL berhasil.',
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        supabaseConfigured: true,
        connected: false,
        message: err?.message || 'Gagal menghubungi Supabase.',
      },
      { status: 500 }
    );
  }
}
