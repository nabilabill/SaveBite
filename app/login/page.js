'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    if (isRegister && !formData.name) {
      setError('Nama lengkap wajib diisi untuk pendaftaran.');
      return;
    }

    // Simulasi autentikasi (bisa diganti dengan Supabase Auth nanti)
    const userSession = {
      name: isRegister ? formData.name : formData.email.split('@')[0],
      email: formData.email,
    };
    localStorage.setItem('savebite_user', JSON.stringify(userSession));
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#F6F8F5] flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {/* Header Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#1B4332] text-white font-bold text-xl mb-3">
            S
          </div>
          <h1 className="text-2xl font-bold text-[#1B4332]">SaveBite</h1>
          <p className="text-xs text-gray-500 mt-1">Save Food, Save Earth</p>
        </div>

        {/* Toggle Masuk / Daftar */}
        <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              !isRegister ? 'bg-white text-[#1B4332] shadow-sm' : 'text-gray-500'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              isRegister ? 'bg-white text-[#1B4332] shadow-sm' : 'text-gray-500'
            }`}
          >
            Daftar
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                placeholder="Contoh: Nabila"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#2D6A4F]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="nama@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#2D6A4F]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Kata Sandi
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#2D6A4F]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-semibold text-sm rounded-xl transition mt-2"
          >
            {isRegister ? 'Daftar Sekarang' : 'Masuk ke SaveBite'}
          </button>
        </form>
      </div>
    </div>
  );
}