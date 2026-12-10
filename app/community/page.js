"use client";

import { useState } from "react";

const INITIAL_POSTS = [
  {
    id: 1,
    author: "Nabila",
    handle: "@nabila.savebite",
    avatar: "NB",
    time: "15 menit lalu",
    following: true,
    text: "Tadi sore baru nyelamatin 2 kotak roti gandum dan pastry dari bakery dekat kampus. Dipotong kecil lalu disimpan di wadah kedap udara biar awet sampai besok pagi!",
    image: "",
    likes: 18,
    liked: false,
    comments: [
      {
        id: 101,
        author: "Gilang",
        time: "8 menit lalu",
        text: "Mantap, roti gandum memang paling enak kalau dipanggang sebentar besok paginya.",
      },
    ],
  },
  {
    id: 2,
    author: "Faiza",
    handle: "@faiza.bite",
    avatar: "FZ",
    time: "1 jam lalu",
    following: false,
    text: "Sisa nasi putih dan sayuran tumis semalam enaknya dibikin nasi goreng kampung pakai telur. Zero waste dan tetap kenyang!",
    image: "",
    likes: 24,
    liked: true,
    comments: [
      {
        id: 201,
        author: "Ikhsan",
        time: "42 menit lalu",
        text: "Setuju banget, menu andalan akhir bulan nih.",
      },
      {
        id: 202,
        author: "Mulki",
        time: "20 menit lalu",
        text: "Tambah irisan cabai rawit makin mantap!",
      },
    ],
  },
];

export default function HalamanCommunity() {
  const [activeTab, setActiveTab] = useState("untuk-kamu");
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newText, setNewText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageError, setImageError] = useState("");
  const [activePostId, setActivePostId] = useState(null);
  const [commentText, setCommentText] = useState("");

  const visiblePosts =
    activeTab === "mengikuti"
      ? posts.filter((post) => post.following)
      : posts;

  const selectedPost = posts.find((post) => post.id === activePostId) || null;

  function handleToggleLike(postId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.liked;
        return {
          ...post,
          liked: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
        };
      })
    );
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    setImageError("");

    if (!file) {
      setImageFile(null);
      setImagePreview("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setImageError("File harus berupa gambar (JPG, PNG, atau WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setImageFile(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
  }

  function resetCreateModal() {
    setNewText("");
    setImageFile(null);
    setImagePreview("");
    setImageError("");
    setIsCreateOpen(false);
  }

  function handleCreatePost(e) {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) return;

    // Nanti saat Supabase Storage siap, imageFile diunggah ke bucket lalu publicUrl disimpan ke kolom image
    const newPost = {
      id: Date.now(),
      author: "Mulki",
      handle: "@mulki.adli",
      avatar: "MK",
      time: "Baru saja",
      following: true,
      text: trimmed,
      image: imagePreview,
      likes: 0,
      liked: false,
      comments: [],
    };

    setPosts((prev) => [newPost, ...prev]);
    resetCreateModal();
  }

  function handleAddComment(e) {
    e.preventDefault();
    if (!selectedPost) return;
    const trimmed = commentText.trim();
    if (!trimmed) return;

    const nextComment = {
      id: Date.now(),
      author: "Mulki",
      time: "Baru saja",
      text: trimmed,
    };

    setPosts((prev) =>
      prev.map((post) =>
        post.id === selectedPost.id
          ? { ...post, comments: [...post.comments, nextComment] }
          : post
      )
    );
    setCommentText("");
  }

  return (
    <main className="mx-auto max-w-xl px-4 pb-24 pt-6">
      {/* Header & Tab */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 pb-3 pt-1 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-brand">Community</h1>
            <p className="text-xs text-muted">
              Berbagi tips selamatkan makanan & cerita komunitas SaveBite
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            aria-label="Buat postingan baru"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white shadow hover:bg-emerald-700"
          >
            +
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => setActiveTab("untuk-kamu")}
            className={`rounded-lg py-2 transition ${
              activeTab === "untuk-kamu"
                ? "bg-white font-semibold text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Untuk Kamu
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mengikuti")}
            className={`rounded-lg py-2 transition ${
              activeTab === "mengikuti"
                ? "bg-white font-semibold text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Mengikuti
          </button>
        </div>
      </header>

      {/* Feed PostCard */}
      <section className="mt-4 space-y-4">
        {visiblePosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm font-medium text-gray-700">
              Belum ada postingan di tab Mengikuti.
            </p>
            <p className="mt-1 text-xs text-muted">
              Fitur mengikuti penuh segera hadir — cek tab Untuk Kamu untuk melihat semua cerita.
            </p>
          </div>
        ) : (
          visiblePosts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs"
            >
              {/* Avatar, Nama, Waktu */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                    {post.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {post.author}
                    </p>
                    <p className="text-xs text-muted">
                      {post.handle} · {post.time}
                    </p>
                  </div>
                </div>
              </div>

              {/* Teks Postingan */}
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-800">
                {post.text}
              </p>

              {/* Gambar Postingan (jika ada) */}
              {post.image ? (
                <div className="mt-3 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                  <img
                    src={post.image}
                    alt={`Gambar kiriman ${post.author}`}
                    className="max-h-80 w-full object-cover"
                  />
                </div>
              ) : null}

              {/* Tombol Like & Komentar */}
              <div className="mt-4 flex items-center gap-5 border-t border-gray-100 pt-3 text-sm">
                <button
                  type="button"
                  onClick={() => handleToggleLike(post.id)}
                  className={`flex items-center gap-1.5 font-medium transition ${
                    post.liked
                      ? "text-rose-600"
                      : "text-gray-600 hover:text-rose-600"
                  }`}
                >
                  <span>{post.liked ? "♥" : "♡"}</span>
                  <span>{post.likes} Suka</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePostId(post.id)}
                  className="flex items-center gap-1.5 font-medium text-gray-600 transition hover:text-emerald-700"
                >
                  <span>💬</span>
                  <span>{post.comments.length} Komentar</span>
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Modal Buat Postingan (+) */}
      {isCreateOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Buat Postingan Baru
              </h2>
              <button
                type="button"
                onClick={resetCreateModal}
                className="rounded-lg px-2 py-1 text-sm text-gray-500 hover:bg-gray-100"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700">
                  Cerita atau tips kamu
                </label>
                <textarea
                  rows={4}
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Bagikan pengalaman menyelamatkan makanan hari ini..."
                  className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-900 focus:border-emerald-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700">
                  Upload foto (opsional, maks. 5 MB)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-1 block w-full cursor-pointer rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-xs text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-emerald-700"
                />
                {imageError ? (
                  <p className="mt-1 text-xs text-rose-600">{imageError}</p>
                ) : null}
              </div>

              {imagePreview ? (
                <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                  <img
                    src={imagePreview}
                    alt="Preview gambar"
                    className="max-h-56 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview("");
                    }}
                    className="absolute right-2 top-2 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-medium text-white hover:bg-black"
                  >
                    Hapus foto
                  </button>
                </div>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetCreateModal}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Kirim Postingan
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Modal Komentar Detail Postingan */}
      {selectedPost ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Komentar · {selectedPost.author}
                </h2>
                <p className="text-xs text-muted">{selectedPost.time}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePostId(null);
                  setCommentText("");
                }}
                className="rounded-lg px-2 py-1 text-sm text-gray-500 hover:bg-gray-100"
              >
                Tutup
              </button>
            </div>

            <p className="mt-3 rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-700">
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
                    className="rounded-xl border border-gray-100 bg-white p-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-900">
                        {c.author}
                      </span>
                      <span className="text-muted">{c.time}</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-700">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddComment}
              className="mt-3 flex gap-2 border-t border-gray-100 pt-3"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Tulis komentar..."
                className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Kirim
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}