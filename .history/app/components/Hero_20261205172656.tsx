
"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent, KeyboardEvent } from "react";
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
    image: "/images/seminar-pusdiklat.jpg",
    alt: "Dokumentasi kegiatan Yayasan Cakrawala Garda Indonesia",
  },
  {
    eyebrow: "Kepedulian Membawa Harapan",
    title: "Ulurkan Tangan",
    highlight: "Tebarkan Kebaikan",
    description:
      "Setiap dukungan menjadi bagian dari langkah nyata untuk membantu sesama dan menciptakan masa depan yang lebih baik.",
    button: "Donasi Sekarang",
    href: "/donasi",
    image: "/images/uluran.png",
    alt: "Dokumentasi kegiatan sosial Yayasan Cakrawala Garda Indonesia",
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);

  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const activeSlide = slides[activeIndex];

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
    setUserInteracted(true);
  };

  const prevSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + slides.length) % slides.length
    );
    setUserInteracted(true);
  };

  const goToSlide = (index: number) => {
    setActiveIndex(index);
    setUserInteracted(true);
  };

  // AUTOPLAY: timer dimulai ulang setiap kali slide berubah.
  useEffect(() => {
    if (isPaused) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5500);

    return () => window.clearInterval(interval);
  }, [activeIndex, isPaused]);

  // SWIPE / DRAG
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const target = event.target as HTMLElement;

    // Klik pada tombol atau tautan tidak dianggap sebagai swipe.
    if (target.closest("a, button")) return;

    pointerStart.current = {
      x: event.clientX,
      y: event.clientY,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;

    const deltaX = event.clientX - pointerStart.current.x;
    const deltaY = event.clientY - pointerStart.current.y;

    // Swipe horizontal minimal 50px.
    if (
      Math.abs(deltaX) > 50 &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      if (deltaX < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    pointerStart.current = null;
  };

  const handlePointerCancel = () => {
    pointerStart.current = null;
  };

  // KEYBOARD NAVIGATION
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Navigasi keyboard aktif ketika area carousel difokuskan.
    if (event.target !== event.currentTarget) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      nextSlide();
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prevSlide();
    }
  };

  return (
    <section
      className="relative overflow-hidden bg-[#153f32] text-white"
      aria-label="Carousel utama Cakrawala Garda"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setIsPaused(false);
        }
      }}
    >
      <div className="container mx-auto px-5 sm:px-8 lg:px-10">
        {/* HERO CONTENT */}
        <div
          className="flex min-h-[600px] select-none flex-col justify-center gap-10 py-12 sm:py-16 lg:min-h-[640px] lg:flex-row lg:items-center lg:gap-14 lg:py-20 xl:gap-20"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          aria-label="Konten carousel. Gunakan tombol panah kiri dan kanan untuk berpindah slide."
          style={{ touchAction: "pan-y" }}
        >
          {/* TEXT */}
          <div
            key={`text-${activeIndex}`}
            className="w-full min-w-0 flex-1 animate-[heroFade_0.45s_ease-out] lg:max-w-[510px]"
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-[#d8b76a]" />

              <p className="text-[11px] font-semibold uppercase tracking-[2px] text-[#d8b76a] sm:text-xs">
                {activeSlide.eyebrow}
              </p>
            </div>

            <h1 className="text-[2.7rem] font-bold leading-[1.12] tracking-[-0.035em] sm:text-5xl lg:text-[3.65rem] xl:text-[4.1rem]">
              <span className="block text-[#ed414b]">
                {activeSlide.title}
              </span>

              <span className="mt-1 block text-white">
                {activeSlide.highlight}
              </span>
            </h1>

            <p className="mt-6 max-w-[460px] text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              {activeSlide.description}
            </p>

            <div className="mt-8">
              <Link
                href={activeSlide.href}
                draggable={false}
                className="group inline-flex min-h-12 items-center gap-5 bg-[#d8b76a] px-6 py-3 text-sm font-semibold text-[#153f32] transition-colors hover:bg-[#e5c77f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#153f32]"
              >
                {activeSlide.button}

                <span className="text-lg transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </div>

          {/* IMAGE */}
          <div
            key={`image-${activeIndex}`}
            className="w-full min-w-0 flex-1 animate-[heroFade_0.45s_ease-out]"
          >
            <div className="relative ml-auto w-full max-w-[680px] overflow-hidden bg-white/[0.06]">
              <div className="relative aspect-[5/4] w-full">
                <Image
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  fill
                  priority={activeIndex === 0}
                  draggable={false}
                  sizes="(max-width: 1023px) 100vw, 55vw"
                  className="pointer-events-none object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* CAROUSEL FOOTER */}
        <div className="flex items-center justify-between gap-3 border-t border-white/15 py-5 sm:py-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <span className="text-sm font-semibold tabular-nums text-[#d8b76a]">
              0{activeIndex + 1}
            </span>

            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.button}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`Tampilkan slide ${index + 1}: ${slide.button}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] ${
                    activeIndex === index
                      ? "w-10 bg-[#d8b76a]"
                      : "w-3 bg-white/30 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            <span className="text-xs text-white/35">03</span>
          </div>

          <p className="hidden text-xs text-white/40 md:block">
            Berdiri Atas Gerakan Hati Nurani. Sejak 2023.
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Slide sebelumnya"
              className="flex h-9 w-9 items-center justify-center border border-white/20 text-white/80 transition hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#153f32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a]"
            >
              ←
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide berikutnya"
              className="flex h-9 w-9 items-center justify-center border border-white/20 text-white/80 transition hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#153f32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a]"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* ANIMATION */}
      <style jsx>{`
        @keyframes heroFade {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          :global(*) {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  );
}
