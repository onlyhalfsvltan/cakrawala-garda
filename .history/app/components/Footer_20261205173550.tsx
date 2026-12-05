
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    // Fallback jika IntersectionObserver tidak tersedia.
    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="tentang-kami"
      className="scroll-mt-24 overflow-hidden bg-[#f7f7f2] py-16 sm:py-20 lg:py-24"
    >
      <div className="container mx-auto flex flex-col items-center gap-12 px-5 sm:px-6 lg:flex-row lg:gap-16 lg:px-8">

        {/* CONTENT */}
        <div
          className={`w-full min-w-0 flex-1 transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-8 opacity-0"
          }`}
        >
          <p className="mb-4 text-xs font-bold uppercase tracking-[2.5px] text-[#b18b3e] sm:text-sm">
            Tentang Kami
          </p>

          <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight text-[#153f32] sm:text-4xl lg:text-[2.8rem]">
            Mengenal Lebih Dekat
            <span className="mt-1 block text-[#b18b3e]">
              Cakrawala Garda Indonesia
            </span>
          </h2>

          <p className="mt-6 text-sm leading-7 text-[#6b756f] sm:text-base sm:leading-8">
            Yayasan Cakrawala Garda Indonesia telah menjalani berbagai
            program dan kegiatan dari awal terbentuk sebagai wujud
            komitmen dalam memberikan kontribusi nyata bagi masyarakat.
            Seiring berjalannya waktu, yayasan terus bertumbuh dan
            mengembangkan program-program yang selaras dengan kebutuhan
            masyarakat, dengan harapan dapat menghadirkan manfaat yang
            lebih luas dan berkelanjutan.
          </p>

          <p className="mt-5 text-sm leading-7 text-[#6b756f] sm:text-base sm:leading-8">
            Dalam menjalankan visi dan misinya, Yayasan Cakrawala Garda
            Indonesia berlandaskan pada empat pilar utama.
          </p>

          <Link
            href="/program"
            className="group mt-7 inline-flex min-h-12 items-center gap-3 rounded-md bg-[#153f32] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#245b49] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b18b3e]"
          >
            Selengkapnya
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>

        {/* IMAGE SECTION */}
        <div
          className={`w-full min-w-0 flex-1 transition-all duration-700 delay-150 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-8 opacity-0"
          }`}
        >
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">

            {/* MAIN IMAGE */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white shadow-lg sm:rounded-2xl">
              <Image
                src="/images/gandeng.png"
                alt="Kegiatan Yayasan Cakrawala Garda Indonesia"
                fill
                loading="lazy"
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-contain"
              />
            </div>

            {/* SECONDARY IMAGE */}
            <div className="absolute -bottom-4 left-4 h-20 w-20 overflow-hidden rounded-lg border-2 border-[#d8b76a] bg-white p-1 shadow-lg sm:-bottom-5 sm:-left-5 sm:h-28 sm:w-28">
              <Image
                src="/images/3d-indo.png"
                alt="Ilustrasi peta Indonesia"
                fill
                loading="lazy"
                sizes="(max-width: 639px) 80px, 112px"
                className="object-contain p-1"
              />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
