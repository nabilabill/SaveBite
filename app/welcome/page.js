'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import SaveBiteLogo from '@/components/SaveBiteLogo';
import Button from '@/components/Button';

const slides = [
  {
    image: '/images/hero-pastry.jpg',
    badge: 'Surprise Bag',
    title: 'Temukan Surprise Bag Terdekat',
    description:
      'Jelajahi paket makanan berlebih yang masih layak konsumsi dari toko & UMKM sekitar dengan harga jauh lebih hemat.',
  },
  {
    image: '/images/stores/artisan-bakery.jpg',
    badge: 'Impact Visibility',
    title: 'Hemat Uang & Cegah Food Waste',
    description:
      'Setiap pembelian menampilkan porsi makanan yang terselamatkan, pengurangan emisi CO₂, dan uang yang kamu hemat.',
  },
  {
    image: '/images/community-pizza.jpg',
    badge: 'Community-Driven',
    title: 'Berbagi Tips di Komunitas',
    description:
      'Bagikan ulasan toko, ide olahan makanan sisa, dan inspirasi gaya hidup anti-food waste bersama komunitas SaveBite.',
  },
];

function WelcomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isReplay = searchParams.get('replay') === '1';

  const [showSplash, setShowSplash] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const completed = localStorage.getItem('onboardingCompleted');

    if (completed === 'true' && !isReplay) {
      const quickTimer = setTimeout(() => {
        router.replace('/login');
      }, 900);
      return () => clearTimeout(quickTimer);
    }

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, [router, isReplay]);

  function finishOnboarding() {
    localStorage.setItem('onboardingCompleted', 'true');
    router.replace('/login');
  }

  if (showSplash) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-between bg-brand-dark px-6 py-12 text-center text-white">
        <div className="w-full text-left">
          <span className="text-[11px] font-semibold tracking-widest text-brand-light uppercase">
            Kelompok 1 · SaveBite
          </span>
        </div>

        <div className="flex flex-col items-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 p-3 backdrop-blur-xs">
            <SaveBiteLogo className="h-14 w-14" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">SaveBite</h1>
          <p className="mt-2 text-sm text-brand-light">Save Food, Save Earth</p>
        </div>

        <div className="relative h-44 w-full overflow-hidden rounded-3xl border border-white/15">
          <Image
            src="/images/hero-pastry.jpg"
            alt="Ilustrasi SaveBite"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      </main>
    );
  }

  const slide = slides[currentSlide];

  return (
    <main className="flex min-h-screen flex-col justify-between bg-cream px-5 py-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SaveBiteLogo className="h-7 w-7" />
          <span className="text-sm font-bold text-brand-dark">SaveBite</span>
        </div>
        <button
          type="button"
          onClick={finishOnboarding}
          className="text-xs font-semibold text-muted hover:text-brand-dark"
        >
          Lewati →
        </button>
      </div>

      <div className="my-6 flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative mb-6 h-60 w-full overflow-hidden rounded-3xl border border-line bg-brand-dark shadow-sm">
          <Image
            src={slide.image}
            alt={slide.title}
            fill
            unoptimized
            className="object-cover"
          />
        </div>

        <span className="rounded-full bg-mint px-3 py-1 text-[11px] font-semibold text-brand-dark">
          {slide.badge}
        </span>

        <h1 className="mt-3 text-2xl font-bold text-brand-dark">
          {slide.title}
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
          {slide.description}
        </p>

        <div className="mt-7 flex gap-2">
          {slides.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-label={`Slide ${index + 1}`}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentSlide
                  ? 'w-8 bg-brand-dark'
                  : 'w-2 bg-line'
              }`}
            />
          ))}
        </div>
      </div>

      <Button
        type="button"
        onClick={() => {
          if (currentSlide === slides.length - 1) {
            finishOnboarding();
          } else {
            setCurrentSlide((prev) => prev + 1);
          }
        }}
        className="w-full rounded-xl bg-brand-dark py-3.5 text-sm font-bold hover:bg-brand"
      >
        {currentSlide === slides.length - 1 ? 'Mulai Sekarang' : 'Lanjut'}
      </Button>
    </main>
  );
}

export default function WelcomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-brand-dark text-sm text-white">
          Memuat SaveBite...
        </div>
      }
    >
      <WelcomeContent />
    </Suspense>
  );
}
