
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
    image: "/images/kegiatan1.jpg",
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
    image: "/images/kegiatan2.jpg",
    alt: "Dokumentasi kegiatan sosial Yayasan Cakrawala Garda Indonesia",
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const activeSlide = slides[activeIndex];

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
    if (isPaused) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5500);

    return () => window.clearInterval(interval);
  }, [isPaused]);

  // SWIPE / DRAG
  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const target = event.target as HTMLElement;

    if (target.closest("a, button")) return;

    pointerStart.current = {
      x: event.clientX,
      y: event.clientY,
    };
  };

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!pointerStart.current) return;

    const deltaX = event.clientX - pointerStart.current.x;
    const deltaY = event.clientY - pointerStart.current.y;

    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      deltaX < 0 ? nextSlide() : prevSlide();
    }

    pointerStart.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") nextSlide();
    if (event.key === "ArrowLeft") prevSlide();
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
      <div className="container mx-auto px-5 sm:px-6 lg:px-8">
        {/* HERO CONTENT */}
        <div
          className="flex min-h-0 flex-col justify-center gap-9 py-12 sm:gap-12 sm:py-16 lg:min-h-[570px] lg:flex-row lg:items-center lg:gap-12 lg:py-16 xl:gap-20"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
          }}
          onPointerLeave={() => {
            pointerStart.current = null;
          }}
          onKeyDown={handleKeyDown}
          style={{ touchAction: "pan-y" }}
        >
          {/* TEXT */}
          <div
            key={`text-${activeIndex}`}
            className="w-full min-w-0 flex-1 animate-[heroFade_0.5s_ease-out] lg:max-w-[540px]"
          >
            <p className="mb-5 text-[11px] font-semibold uppercase tracking-[2px] text-[#d8b76a] sm:text-xs sm:tracking-[2.5px]">
              {activeSlide.eyebrow}
            </p>

            <h1 className="text-[2.5rem] font-bold leading-[1.13] tracking-tight sm:text-5xl lg:text-[3.6rem] xl:text-[4rem]">
              <span className="block text-[#ed414b]">
                {activeSlide.title}
              </span>

              <span className="mt-1 block text-white">
                {activeSlide.highlight}
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-sm leading-7 text-white/75 sm:mt-7 sm:text-base sm:leading-8">
              {activeSlide.description}
            </p>

            <Link
              href={activeSlide.href}
              draggable={false}
              className="mt-8 inline-flex min-h-12 items-center gap-4 rounded-md bg-[#d8b76a] px-6 py-3 text-sm font-semibold text-[#153f32] transition-colors duration-200 hover:bg-[#e5c77f] sm:mt-9"
            >
              {activeSlide.button}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* IMAGE */}
          <div
            key={`image-${activeIndex}`}
            className="flex w-full min-w-0 flex-1 animate-[heroFade_0.5s_ease-out] items-center justify-center"
          >
            <div className="relative w-full max-w-[590px] overflow-hidden rounded-lg bg-white/[0.04]">
              <div className="relative aspect-[5/4] w-full">
                <Image
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  fill
                  priority={activeIndex === 0}
                  draggable={false}
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="pointer-events-none object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SLIDE INDICATOR */}
        <div className="flex items-center justify-between border-t border-white/15 py-5 sm:py-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-sm font-semibold tabular-nums text-[#d8b76a]">
              0{activeIndex + 1}
            </span>

            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.button}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Tampilkan slide ${index + 1}: ${slide.button}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeIndex === index
                      ? "w-9 bg-[#d8b76a]"
                      : "w-3 bg-white/35 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            <span className="text-xs text-white/40">03</span>
          </div>

          <p className="hidden text-xs text-white/40 sm:block">
            Berdiri Atas Gerakan Hati Nurani. Sejak 2023.
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes heroFade {
          from {
            opacity: 0;
            transform: translateY(7px);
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
