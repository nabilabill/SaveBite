"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const slides = [
  {
    emoji: "🥗",
    title: "Temukan Surprise Bag",
    description:
      "Jelajahi berbagai makanan berkualitas dari toko dan restoran di sekitarmu.",
  },
  {
    emoji: "💚",
    title: "Hemat Uang dan Makanan",
    description:
      "Nikmati makanan dengan harga lebih hemat sekaligus mengurangi pemborosan.",
  },
  {
    emoji: "🌍",
    title: "Bergabung dengan Komunitas",
    description:
      "Jadilah bagian dari gerakan peduli lingkungan bersama komunitas SaveBite.",
  },
];

export default function WelcomePage() {
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const completed = localStorage.getItem("onboardingCompleted");

    if (completed === "true") {
      router.replace("/login");
      return;
    }

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  function finishOnboarding() {
    localStorage.setItem("onboardingCompleted", "true");
    router.replace("/login");
  }

  if (showSplash) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-green-600 px-6 text-center text-white">
        <div className="mb-5 text-7xl">🥗</div>
        <h1 className="text-4xl font-bold">SaveBite</h1>
        <p className="mt-3 text-lg">Save Food, Save Earth</p>
      </main>
    );
  }

  const slide = slides[currentSlide];

  return (
    <main className="flex min-h-screen flex-col items-center justify-between bg-white px-6 py-10 text-center">
      <button
        onClick={finishOnboarding}
        className="self-end text-sm font-medium text-gray-500"
      >
        Lewati
      </button>

      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="mb-8 text-8xl">{slide.emoji}</div>

        <h1 className="text-3xl font-bold text-green-700">
          {slide.title}
        </h1>

        <p className="mt-4 max-w-sm text-base leading-7 text-gray-600">
          {slide.description}
        </p>

        <div className="mt-10 flex gap-2">
          {slides.map((item, index) => (
            <div
              key={index}
              className={`h-2 rounded-full ${
                index === currentSlide
                  ? "w-8 bg-green-600"
                  : "w-2 bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>

      <button
        onClick={() => {
          if (currentSlide === slides.length - 1) {
            finishOnboarding();
          } else {
            setCurrentSlide(currentSlide + 1);
          }
        }}
        className="w-full rounded-xl bg-green-600 px-6 py-4 font-semibold text-white hover:bg-green-700"
      >
        {currentSlide === slides.length - 1 ? "Mulai" : "Lanjut"}
      </button>
    </main>
  );
}