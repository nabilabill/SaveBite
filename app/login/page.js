'use client';

import { Suspense, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Card from '@/components/Card';
import Button from '@/components/Button';
import SaveBiteLogo from '@/components/SaveBiteLogo';

const USER_STORAGE_KEY = 'savebite_user';
const USER_EVENT = 'savebite-user-change';

function subscribeUser(callback) {
  if (typeof window === 'undefined') return () => {};
  const handleStorage = (e) => {
    if (e.key === USER_STORAGE_KEY || e.key === null) callback();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(USER_EVENT, callback);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(USER_EVENT, callback);
  };
}

function getUserSnapshot() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(USER_STORAGE_KEY);
}

function getServerUserSnapshot() {
  return null;
}

function parseUser(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const redirectTarget =
    redirectParam && redirectParam.startsWith('/') ? redirectParam : '/';

  const rawUser = useSyncExternalStore(
    subscribeUser,
    getUserSnapshot,
    getServerUserSnapshot
  );
  const activeUser = parseUser(rawUser);

  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  const handleLogout = () => {
    localStorage.removeItem(USER_STORAGE_KEY);
    window.dispatchEvent(new Event(USER_EVENT));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = formData.email.trim();
    const trimmedName = formData.name.trim();

    if (!trimmedEmail || !formData.password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Format email tidak valid.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    if (isRegister && !trimmedName) {
      setError('Nama lengkap wajib diisi untuk pendaftaran.');
      return;
    }

    // Simulasi autentikasi (siap dihubungkan ke Supabase Auth)
    const fallbackName = trimmedEmail.split('@')[0] || 'Pengguna';
    const userSession = {
      name: isRegister ? trimmedName : fallbackName,
      email: trimmedEmail,
      loggedInAt: new Date().toISOString(),
    };

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userSession));
    window.dispatchEvent(new Event(USER_EVENT));
    router.replace(redirectTarget);
  };

  return (
    <main className="flex min-h-[calc(100vh-5rem)] flex-col justify-center px-5 py-8">
      <Card className="p-6 shadow-xs">
        {/* Header Logo sesuai PPT halaman 1 */}
        <div className="mb-6 text-center">
          <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-dark p-2 shadow-xs">
            <SaveBiteLogo className="h-12 w-12" />
          </div>
          <h1 className="text-2xl font-bold text-brand-dark">SaveBite</h1>
          <p className="mt-1 text-xs text-muted">Save Food, Save Earth</p>
        </div>

        {/* Info sesi aktif jika pengguna sudah login */}
        {activeUser && (
          <div className="mb-5 rounded-2xl border border-brand-light bg-mint/60 p-3.5 text-xs">
            <p className="font-semibold text-brand-dark">
              Kamu sudah masuk sebagai {activeUser.name}
            </p>
            <p className="mt-0.5 text-muted">{activeUser.email}</p>
            <div className="mt-3 flex gap-2">
              <Button
                type="button"
                onClick={() => router.push(redirectTarget)}
                className="flex-1 py-2 text-xs"
              >
                Lanjutkan
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleLogout}
                className="py-2 text-xs"
              >
                Ganti Akun
              </Button>
            </div>
          </div>
        )}

        {/* Toggle Masuk / Daftar */}
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-cream p-1">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              !isRegister
                ? 'bg-white text-brand-dark shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              isRegister
                ? 'bg-white text-brand-dark shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Daftar
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label
                htmlFor="login-name"
                className="mb-1 block text-xs font-medium text-ink"
              >
                Nama Lengkap
              </label>
              <input
                id="login-name"
                type="text"
                placeholder="Contoh: Nabila"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-xs font-medium text-ink"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              placeholder="nama@email.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-xs font-medium text-ink"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 pr-16 text-sm outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 text-xs font-medium text-brand"
              >
                {showPassword ? 'Tutup' : 'Lihat'}
              </button>
            </div>
          </div>

          <Button type="submit" className="mt-2 w-full rounded-xl py-3">
            {isRegister ? 'Daftar Sekarang' : 'Masuk ke SaveBite'}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
          <Link href="/welcome?replay=1" className="hover:text-brand">
            Panduan aplikasi
          </Link>
          <Link href="/" className="font-medium text-brand hover:underline">
            Lewati ke Beranda →
          </Link>
        </div>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-10 text-center text-sm text-muted">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
