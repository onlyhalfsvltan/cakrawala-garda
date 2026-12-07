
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
      className="scroll-mt-20 overflow-hidden bg-[#f7f7f2] py-14 sm:py-20 lg:py-24"
    >
      <div className="container mx-auto flex flex-col gap-8 px-5 sm:gap-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">

        {/* CONTENT */}
        <div
          className={`order-1 min-w-0 transition-all duration-1000 ease-out motion-reduce:translate-y-0 motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          <p className="mb-4 text-xs font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-sm">
            Tentang Kami
          </p>

          <h2 className="max-w-xl text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
            Mengenal Lebih Dekat
            <span className="block text-[#b18b3e]">
              Cakrawala Garda Indonesia
            </span>
          </h2>

          <p className="mt-6 text-lg leading-8 text-[#6b756f] sm:mt-7 sm:text-xl sm:leading-9 lg:text-xl lg:leading-9">
            Yayasan Cakrawala Garda Indonesia telah menjalani berbagai
            program dan kegiatan dari awal terbentuk sebagai wujud
            komitmen dalam memberikan kontribusi nyata bagi masyarakat.
            Seiring berjalannya waktu, yayasan terus bertumbuh dan
            mengembangkan program-program yang selaras dengan kebutuhan
            masyarakat, dengan harapan dapat menghadirkan manfaat yang
            lebih luas dan berkelanjutan.
          </p>

          {/* PARAGRAPH + INLINE BUTTON */}
          <p className="mt-5 text-lg leading-8 text-[#6b756f] sm:mt-6 sm:text-xl sm:leading-9 lg:text-xl lg:leading-9">
            Dalam menjalankan visi dan misinya, Yayasan Cakrawala Garda
            Indonesia berlandaskan pada empat pilar utama, yaitu...{" "}
            <Link
              href="/program"
              className="ml-1 inline-flex items-center whitespace-nowrap rounded-lg bg-[#153f32] px-5 py-3 text-lg font-semibold !text-white align-middle transition-all duration-300 hover:bg-[#2b7761] hover:shadow-lg hover:!text-white focus:!text-white active:!text-white sm:px-7 sm:py-3.5 sm:text-xl"
            >
              Selengkapnya
              <span className="ml-2 text-xl sm:text-2xl">→</span>
            </Link>
          </p>
        </div>

        {/* IMAGE SECTION */}
        <div
          className={`order-2 flex w-full min-w-0 flex-col items-center transition-all duration-1000 delay-200 ease-out motion-reduce:translate-y-0 motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          <div className="relative mx-auto w-full min-w-0 max-w-xl lg:max-w-none">

            {/* MAIN IMAGE */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl shadow-xl sm:rounded-2xl">
              <Image
                src="/images/gandeng.png"
                alt="Kegiatan Yayasan Cakrawala Garda Indonesia"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-contain"
              />
            </div>

            {/* SMALL IMAGE */}
            <div
              className={`absolute -bottom-3 left-3 h-20 w-20 overflow-hidden rounded-lg border-2 border-[#d8b76a] bg-white shadow-lg transition-all duration-1000 delay-500 ease-out sm:-bottom-5 sm:-left-5 sm:h-28 sm:w-28 motion-reduce:transition-none ${
                isVisible
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-5 scale-90 opacity-0"
              }`}
            >
              <Image
                src="/images/3d-indo.png"
                alt="Ilustrasi peta Indonesia"
                fill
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
