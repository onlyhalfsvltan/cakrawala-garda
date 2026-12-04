"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function SiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full flex-col bg-white">
          <div className="h-20 w-full" />
          <div className="flex-1" />
        </div>
      }
    >
      <SiteShellContent>{children}</SiteShellContent>
    </Suspense>
  );
}

function SiteShellContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isAdminPage = pathname.startsWith("/admin");
  const isMemberPage = pathname.startsWith("/anggota");

  if (isAdminPage || isMemberPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col">
      <Navbar />

      <div className="min-w-0 flex-1">
        {children}
      </div>

      <Footer />
    </div>
  );
}