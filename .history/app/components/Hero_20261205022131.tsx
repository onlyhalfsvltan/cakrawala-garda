
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const slides = [
  {
    eyebrow: "Yayasan Cakrawala Garda Indonesia",
    title: "Bersama Membangun",
    highlight: "Indonesia Lebih Bercahaya",
    description:
      "Menjadi bagian dari perubahan melalui kepedulian, kolaborasi, dan aksi nyata untuk masyarakat Indonesia.",
    button: "Tentang Kami",
    href: "/tentang-kami",
    image: "/images/kemanusiaan1.png",
    alt: "Kegiatan kemanusiaan Yayasan Cakrawala Garda Indonesia",
  },
  {
    eyebrow: "Bergerak Bersama, Berdampak Nyata",
    title: "Wujudkan Aksi",
    highlight: "Melalui Kegiatan Bermakna",
    description:
      "Temukan berbagai agenda dan kegiatan sosial, pendidikan, pemberdayaan, serta aksi kemanusiaan bersama Cakrawala Garda.",
    button: "Lihat Agenda",
    href: "/agenda",
    image: "/images/kegiatan1.jpg",
    alt: "Dokumentasi kegiatan Yayasan Cakrawala Garda Indonesia",
  },
  {
    eyebrow: "Kepedulian Membawa Harapan",
    title: "Ulurkan Tangan",
    highlight: "Tebarkan Kebaikan",
    description:
      "Setiap dukungan dan donasi menjadi bagian dari langkah nyata untuk membantu sesama dan menciptakan masa depan yang lebih baik.",
    button: "Donasi Sekarang",
    href: "/donasi",
    image: "/images/kegiatan2.jpg",
    alt: "Dokumentasi kegiatan sosial Yayasan Cakrawala Garda Indonesia",
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };

  const prevSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  // AUTOPLAY
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // MULAI GESER
  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    // Untuk mouse, hanya gunakan klik kiri.
    if (event.pointerType === "mouse" && event.button !== 0) return;

    pointerStartX.current = event.clientX;
  };

  // SELESAI GESER
  const handlePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (pointerStartX.current === null) return;

    const difference = event.clientX - pointerStartX.current;

    // Minimal jarak geser 50px.
    if (Math.abs(difference) > 50) {
      if (difference < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    pointerStartX.current = null;
  };

  const handlePointerCancel = () => {
    pointerStartX.current = null;
  };

  const activeSlide = slides[activeIndex];

  return (
    <section className="relative isolate overflow-hidden bg-[#153f32] text-white">
      {/* DECORATIVE BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-10">
        <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full border-[30px] border-white sm:h-96 sm:w-96 sm:border-[40px]" />

        <div className="absolute -bottom-40 -left-20 h-64 w-64 rounded-full border-[30px] border-[#d8b76a] sm:h-96 sm:w-96 sm:border-[40px]" />
      </div>

      <div className="container relative">
        {/* CAROUSEL CONTENT */}
        <div
          className="grid min-w-0 select-none items-center gap-8 py-10 sm:gap-12 sm:py-16 lg:min-h-[570px] lg:grid-cols-2 lg:gap-12 lg:py-20"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={{ touchAction: "pan-y" }}
        >
          {/* TEXT CONTENT */}
          <div
            key={`text-${activeIndex}`}
            className="min-w-0 max-w-2xl animate-[fadeIn_0.6s_ease-in-out]"
          >
            <p className="mb-4 text-xs font-semibold uppercase tracking-[2px] text-[#d8b76a] sm:mb-6 sm:text-sm sm:tracking-[3px]">
              {activeSlide.eyebrow}
            </p>

            <h1 className="text-3xl font-bold leading-[1.2] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
              <span className="text-red-500">
                {activeSlide.title}
              </span>

              <span className="mt-1 block text-white">
                {activeSlide.highlight}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:mt-7 sm:text-base sm:leading-8 lg:text-lg">
              {activeSlide.description}
            </p>

            {/* CTA BUTTON */}
            <div className="mt-7 sm:mt-9">
              <Link
                href={activeSlide.href}
                draggable={false}
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#d8b76a] px-6 py-3 text-sm font-bold text-[#153f32] shadow-lg transition hover:bg-[#c7a653] hover:shadow-xl sm:px-8 sm:py-4 sm:text-base"
              >
                {activeSlide.button}

                <span className="ml-3 text-lg" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div
            key={`image-${activeIndex}`}
            className="relative min-w-0 w-full animate-[fadeIn_0.6s_ease-in-out]"
          >
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-white/[0.03] shadow-2xl sm:rounded-2xl">
              <Image
                src={activeSlide.image}
                alt={activeSlide.alt}
                fill
                priority={activeIndex === 0}
                draggable={false}
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>

        {/* CAROUSEL NAVIGATION */}
        <div className="relative flex items-center justify-between gap-4 pb-8 sm:pb-10">
          {/* SLIDE INDICATORS */}
          <div className="flex items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.button}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Tampilkan slide ${index + 1}: ${slide.button}`}
                aria-current={activeIndex === index ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeIndex === index
                    ? "w-9 bg-[#d8b76a]"
                    : "w-2.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>

          {/* PREV / NEXT BUTTONS */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Slide sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#153f32]"
            >
              <span aria-hidden="true">←</span>
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#153f32]"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* ANIMATION */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
