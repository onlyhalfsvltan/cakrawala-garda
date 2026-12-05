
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
    number: "01",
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
    number: "02",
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
    number: "03",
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
    }, 5000);

    return () => window.clearInterval(interval);
  }, [isPaused]);

  // SWIPE / DRAG
  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const target = event.target as HTMLElement;

    // Jangan menganggap klik tombol atau tautan sebagai gerakan swipe.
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

    // Swipe horizontal minimal 55px dan harus lebih dominan dari gerakan vertikal.
    if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) {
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
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      nextSlide();
    }

    if (event.key === "ArrowLeft") {
      prevSlide();
    }
  };

  return (
    <section
      className="relative isolate overflow-hidden bg-[#153f32] text-white"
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
      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-48 h-[420px] w-[420px] rounded-full border-[55px] border-white/[0.035] sm:h-[600px] sm:w-[600px]" />

        <div className="absolute -bottom-64 -left-40 h-[420px] w-[420px] rounded-full border-[55px] border-[#d8b76a]/[0.07] sm:h-[600px] sm:w-[600px]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,rgba(216,183,106,0.09),transparent_45%)]" />
      </div>

      <div className="container relative mx-auto px-4">
        {/* MAIN CONTENT */}
        <div
          className="flex min-w-0 select-none flex-col items-center gap-10 py-12 sm:gap-14 sm:py-16 lg:min-h-[600px] lg:flex-row lg:gap-12 lg:py-20 xl:gap-20"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onPointerLeave={handlePointerCancel}
          onKeyDown={handleKeyDown}
          style={{ touchAction: "pan-y" }}
        >
          {/* LEFT: TEXT */}
          <div
            key={`text-${activeIndex}`}
            className="w-full min-w-0 flex-1 animate-[heroFade_0.65s_ease-out] lg:py-8"
          >
            {/* EYEBROW */}
            <div className="mb-6 flex items-center gap-3 sm:mb-8">
              <span className="h-[2px] w-8 bg-[#d8b76a] sm:w-10" />

              <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#d8b76a] sm:text-xs sm:tracking-[3px]">
                {activeSlide.eyebrow}
              </p>
            </div>

            {/* HEADING */}
            <h1 className="max-w-2xl text-[2.35rem] font-bold leading-[1.12] tracking-[-0.04em] sm:text-5xl md:text-6xl lg:text-[3.5rem] xl:text-[4.1rem]">
              <span className="block text-[#f04450]">
                {activeSlide.title}
              </span>

              <span className="mt-2 block text-white">
                {activeSlide.highlight}
              </span>
            </h1>

            {/* DESCRIPTION */}
            <p className="mt-6 max-w-xl text-sm leading-7 text-white/65 sm:mt-7 sm:text-base sm:leading-8 lg:text-[17px]">
              {activeSlide.description}
            </p>

            {/* CTA */}
            <div className="mt-8 sm:mt-10">
              <Link
                href={activeSlide.href}
                draggable={false}
                className="group inline-flex min-h-12 items-center gap-4 rounded-lg bg-[#d8b76a] px-6 py-3.5 text-sm font-bold text-[#153f32] shadow-[0_8px_25px_rgba(0,0,0,0.15)] transition duration-300 hover:-translate-y-1 hover:bg-[#e5c77f] hover:shadow-[0_12px_30px_rgba(0,0,0,0.22)] sm:px-7 sm:py-4"
              >
                {activeSlide.button}

                <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>

            {/* SMALL CAPTION */}
            <p className="mt-8 text-[10px] font-medium uppercase tracking-[2px] text-white/35 sm:mt-10">
              Berdiri Atas Gerakan Hati Nurani. Sejak 2023.
            </p>
          </div>

          {/* RIGHT: IMAGE */}
          <div
            key={`image-${activeIndex}`}
            className="relative w-full min-w-0 flex-1 animate-[heroFade_0.65s_ease-out]"
          >
            {/* IMAGE FRAME */}
            <div className="relative mx-auto w-full max-w-[650px]">
              {/* GOLD DECORATIVE CORNER */}
              <div className="absolute -right-2 -top-2 z-0 h-20 w-20 rounded-tr-2xl border-r-2 border-t-2 border-[#d8b76a]/70 sm:-right-3 sm:-top-3 sm:h-28 sm:w-28" />

              <div className="absolute -bottom-2 -left-2 z-0 h-20 w-20 rounded-bl-2xl border-b-2 border-l-2 border-[#d8b76a]/70 sm:-bottom-3 sm:-left-3 sm:h-28 sm:w-28" />

              {/* IMAGE */}
              <div className="relative z-10 flex aspect-[5/4] w-full items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-white/[0.045] shadow-[0_25px_70px_rgba(0,0,0,0.25)] sm:rounded-2xl">
                <Image
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  fill
                  priority={activeIndex === 0}
                  draggable={false}
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="pointer-events-none object-contain p-2 sm:p-4"
                />

                {/* IMAGE OVERLAY LABEL */}
                <div className="absolute bottom-3 left-3 z-20 rounded-md border border-white/15 bg-[#153f32]/80 px-3 py-2 backdrop-blur-md sm:bottom-5 sm:left-5 sm:px-4">
                  <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#d8b76a] sm:text-[10px]">
                    Cakrawala Garda Indonesia
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CAROUSEL FOOTER */}
        <div className="flex items-center justify-between gap-4 border-t border-white/10 py-6 sm:py-7">
          {/* SLIDE PROGRESS */}
          <div className="flex items-center gap-3 sm:gap-5">
            <span className="text-sm font-bold tabular-nums text-[#d8b76a] sm:text-base">
              {activeSlide.number}
            </span>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.number}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Tampilkan slide ${index + 1}: ${slide.button}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    activeIndex === index
                      ? "w-9 bg-[#d8b76a] sm:w-12"
                      : "w-4 bg-white/25 hover:bg-white/60 sm:w-6"
                  }`}
                />
              ))}
            </div>

            <span className="text-xs font-medium tabular-nums text-white/35 sm:text-sm">
              03
            </span>
          </div>

          {/* NAVIGATION */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Slide sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#153f32] sm:h-11 sm:w-11"
            >
              <span aria-hidden="true" className="text-lg">
                ←
              </span>
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#153f32] sm:h-11 sm:w-11"
            >
              <span aria-hidden="true" className="text-lg">
                →
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ANIMATION */}
      <style jsx>{`
        @keyframes heroFade {
          from {
            opacity: 0;
            transform: translateY(12px);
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
