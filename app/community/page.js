'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Card from '@/components/Card';
import Button from '@/components/Button';

const INITIAL_POSTS = [
  {
    id: 1,
    author: 'Olivia',
    handle: '@olivia.savebite',
    avatar: 'OL',
    time: '2 jam lalu',
    following: true,
    title: 'Tips Mengolah roti sisa menjadi Pizza Lezat',
    text: 'Roti tawar atau sourdough sisa Surprise Bag jangan langsung dibuang! Oles saus tomat, beri topping keju & basil lalu panggang 8 menit jadi pizza renyah.',
    image: '/images/community-pizza.jpg',
    likes: 128,
    liked: false,
    comments: [
      {
        id: 101,
        author: 'Nabila',
        time: '1 jam lalu',
        text: 'Ide keren banget! Baru cobain pakai roti dari Artisan Bakery Co. dan hasilnya ludes.',
      },
    ],
  },
  {
    id: 2,
    author: 'Nabila',
    handle: '@nabila.savebite',
    avatar: 'NB',
    time: '15 menit lalu',
    following: true,
    title: 'Berburu Surprise Bag sore di Artisan Bakery Co.',
    text: 'Tadi sore baru nyelamatin 2 kotak roti gandum dan pastry dari bakery dekat kampus. Dipotong kecil lalu disimpan di wadah kedap udara biar awet sampai besok pagi!',
    image: '/images/stores/artisan-bakery.jpg',
    likes: 42,
    liked: true,
    comments: [
      {
        id: 201,
        author: 'Gilang',
        time: '8 menit lalu',
        text: 'Mantap, roti gandum memang paling enak kalau dipanggang sebentar besok paginya.',
      },
    ],
  },
  {
    id: 3,
    author: 'Faiza',
    handle: '@faiza.bite',
    avatar: 'FZ',
    time: '3 jam lalu',
    following: false,
    title: 'Zero waste makan malam hemat',
    text: 'Sisa nasi putih dan sayuran tumis semalam enaknya dibikin nasi goreng kampung pakai telur. Hemat budget sekaligus cegah food waste!',
    image: '/images/stores/nasi-bu-ani.jpg',
    likes: 24,
    liked: false,
    comments: [
      {
        id: 301,
        author: 'Ikhsan',
        time: '42 menit lalu',
        text: 'Setuju banget, menu andalan akhir bulan nih.',
      },
      {
        id: 302,
        author: 'Mulki',
        time: '20 menit lalu',
        text: 'Tambah irisan cabai rawit makin mantap!',
      },
    ],
  },
];

function subscribeUser(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('savebite-user-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('savebite-user-change', callback);
  };
}

function getUserSnapshot() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('savebite_user');
}

function getServerUserSnapshot() {
  return null;
}

function parseActiveUser(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function HalamanCommunity() {
  const rawUser = useSyncExternalStore(
    subscribeUser,
    getUserSnapshot,
    getServerUserSnapshot
  );
  const activeUser = parseActiveUser(rawUser);
  const currentAuthor = activeUser?.name || 'Mulki';

  const [activeTab, setActiveTab] = useState('untuk-kamu');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newText, setNewText] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageError, setImageError] = useState('');
  const [activePostId, setActivePostId] = useState(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/community')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !Array.isArray(json?.posts) || json.posts.length === 0) {
          return;
        }
        setPosts(json.posts);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const visiblePosts =
    activeTab === 'mengikuti'
      ? posts.filter((post) => post.following)
      : posts;

  const selectedPost = posts.find((post) => post.id === activePostId) || null;

  function handleToggleLike(postId) {
    const target = posts.find((p) => p.id === postId);
    const nextLiked = target ? !target.liked : true;

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          liked: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
        };
      })
    );

    fetch(`/api/community/${postId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ liked: nextLiked }),
    }).catch(() => {});
  }

  function handleToggleFollow(postId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, following: !post.following } : post
      )
    );
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    setImageError('');

    if (!file) {
      setImagePreview('');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setImageError('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError('Ukuran gambar maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function resetCreateModal() {
    setNewTitle('');
    setNewText('');
    setImagePreview('');
    setImageError('');
    setIsCreateOpen(false);
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) return;

    const initials = currentAuthor
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const handle = `@${currentAuthor.toLowerCase().replace(/\s+/g, '.')}`;
    const optimisticId = Date.now();
    const optimisticPost = {
      id: optimisticId,
      author: currentAuthor,
      handle,
      avatar: initials || 'SB',
      time: 'Baru saja',
      following: true,
      title: newTitle.trim(),
      text: trimmed,
      image: imagePreview,
      likes: 0,
      liked: false,
      comments: [],
    };

    setPosts((prev) => [optimisticPost, ...prev]);
    resetCreateModal();

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (activeUser?.accessToken) {
        headers.Authorization = `Bearer ${activeUser.accessToken}`;
      }
      const res = await fetch('/api/community', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          author: currentAuthor,
          handle,
          avatar: initials || 'SB',
          title: optimisticPost.title,
          text: trimmed,
          image: optimisticPost.image,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.post) {
          setPosts((prev) =>
            prev.map((item) => (item.id === optimisticId ? json.post : item))
          );
        }
      }
    } catch {
      // Tetap tampilkan postingan lokal bila offline
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!selectedPost) return;
    const trimmed = commentText.trim();
    if (!trimmed) return;

    const targetPostId = selectedPost.id;
    const optimisticCommentId = Date.now();
    const nextComment = {
      id: optimisticCommentId,
      author: currentAuthor,
      time: 'Baru saja',
      text: trimmed,
    };

    setPosts((prev) =>
      prev.map((post) =>
        post.id === targetPostId
          ? { ...post, comments: [...post.comments, nextComment] }
          : post
      )
    );
    setCommentText('');

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (activeUser?.accessToken) {
        headers.Authorization = `Bearer ${activeUser.accessToken}`;
      }
      const res = await fetch(`/api/community/${targetPostId}/comments`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          author: currentAuthor,
          text: trimmed,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.comment) {
          setPosts((prev) =>
            prev.map((post) =>
              post.id === targetPostId
                ? {
                    ...post,
                    comments: post.comments.map((c) =>
                      c.id === optimisticCommentId ? json.comment : c
                    ),
                  }
                : post
            )
          );
        }
      }
    } catch {
      // Tetap tampilkan komentar lokal bila offline
    }
  }

  return (
    <main className="min-h-screen bg-cream pb-8">
      {/* Header & Tabs ala Preview Figma Slide 6 */}
      <header className="sticky top-0 z-10 border-b border-line bg-white/95 px-5 pb-3 pt-4 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-brand-dark">Community</h1>
            <p className="text-[11px] text-muted">
              Berbagi tips anti-food waste & ulasan Surprise Bag
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            aria-label="Buat postingan baru"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-brand-dark text-lg font-bold text-white shadow-xs transition hover:bg-brand"
          >
            +
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 rounded-xl bg-cream p-1">
          <button
            type="button"
            onClick={() => setActiveTab('untuk-kamu')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              activeTab === 'untuk-kamu'
                ? 'bg-white text-brand-dark shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Untuk Kamu
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mengikuti')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              activeTab === 'mengikuti'
                ? 'bg-white text-brand-dark shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Mengikuti
          </button>
        </div>
      </header>

      {/* Feed Postingan */}
      <div className="space-y-4 px-5 pt-4">
        {visiblePosts.map((post) => (
          <Card key={post.id} className="overflow-hidden p-4">
            {/* Baris Author */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-bold text-brand-dark">
                  {post.avatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">{post.author}</p>
                  <p className="text-[11px] text-muted">{post.time}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleFollow(post.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  post.following
                    ? 'border border-line bg-cream text-muted'
                    : 'bg-mint text-brand-dark'
                }`}
              >
                {post.following ? 'Mengikuti' : 'Ikuti'}
              </button>
            </div>

            {post.title && (
              <h2 className="mt-3 text-sm font-bold text-ink">{post.title}</h2>
            )}

            <p className="mt-1.5 text-xs leading-relaxed text-ink/90">
              {post.text}
            </p>

            {post.image && (
              <div className="relative mt-3 h-48 w-full overflow-hidden rounded-xl border border-line bg-mint">
                <Image
                  src={post.image}
                  alt={post.title || post.author}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}

            {/* Aksi Like & Komentar */}
            <div className="mt-3 flex items-center gap-4 border-t border-line pt-3 text-xs text-muted">
              <button
                type="button"
                onClick={() => handleToggleLike(post.id)}
                className={`flex items-center gap-1.5 font-semibold transition ${
                  post.liked ? 'text-brand-dark' : 'text-muted hover:text-ink'
                }`}
              >
                <span>{post.liked ? '💚' : '🤍'}</span>
                <span>{post.likes}</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePostId(post.id)}
                className="flex items-center gap-1.5 font-semibold text-muted hover:text-ink"
              >
                <span>💬</span>
                <span>{post.comments.length} Komentar</span>
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal Buat Postingan */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-bold text-ink">Buat Postingan</h2>
              <button
                type="button"
                onClick={resetCreateModal}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-cream"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="mt-4 space-y-3">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Judul singkat (opsional)"
                className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink outline-none focus:border-brand"
              />
              <textarea
                rows={4}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Bagikan pengalaman Surprise Bag atau tips hemat makanan..."
                className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink outline-none focus:border-brand"
                required
              />

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Tambah Foto (Opsional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-1 block w-full cursor-pointer rounded-xl border border-line bg-cream px-3 py-2 text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-brand-dark file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
                {imageError && (
                  <p className="mt-1 text-xs text-red-600">{imageError}</p>
                )}
              </div>

              {imagePreview && (
                <div className="relative h-44 overflow-hidden rounded-xl border border-line bg-cream">
                  <Image
                    src={imagePreview}
                    alt="Preview gambar"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={resetCreateModal}
                  className="rounded-xl py-2"
                >
                  Batal
                </Button>
                <Button type="submit" className="rounded-xl py-2">
                  Kirim Postingan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Komentar */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col rounded-2xl border border-line bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h2 className="text-base font-bold text-ink">
                  Komentar · {selectedPost.author}
                </h2>
                <p className="text-xs text-muted">{selectedPost.time}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePostId(null);
                  setCommentText('');
                }}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-cream"
              >
                Tutup
              </button>
            </div>

            <p className="mt-3 rounded-xl bg-cream p-3 text-xs leading-relaxed text-ink">
              {selectedPost.text}
            </p>

            <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {selectedPost.comments.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">
                  Belum ada komentar. Jadilah yang pertama berkomentar!
                </p>
              ) : (
                selectedPost.comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-line bg-white p-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-ink">{c.author}</span>
                      <span className="text-muted">{c.time}</span>
                    </div>
                    <p className="mt-1 text-xs text-ink/90">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddComment}
              className="mt-3 flex gap-2 border-t border-line pt-3"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Tulis komentar..."
                className="flex-1 rounded-xl border border-line px-3 py-2 text-sm text-ink outline-none focus:border-brand"
              />
              <Button type="submit" className="rounded-xl px-4 py-2">
                Kirim
              </Button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
