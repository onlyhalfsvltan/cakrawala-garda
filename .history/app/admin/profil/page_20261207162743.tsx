
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  CheckCircle2,
  Contact,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function formatDate(value: string | null) {
  if (!value) return "Belum diisi";

  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function AdminProfilePage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/anggota/login");

  const adminClient = createAdminClient();

  const { data: roles, error: roleError } = await adminClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"]);

  if (roleError || !roles || roles.length === 0) {
    redirect("/admin/login");
  }

  const isSuperAdmin = roles.some(
    (item) => item.role === "super_admin"
  );

  const { data: profile } = await adminClient
    .from("profiles")
    .select(
      "id, full_name, phone, avatar_url, address, occupation, birth_date"
    )
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    "Admin";

  const initial = fullName.charAt(0).toUpperCase();

  const details = [
    {
      label: "Nama Lengkap",
      value: fullName,
      icon: UserRound,
    },
    {
      label: "Alamat Email",
      value: user.email || "Belum tersedia",
      icon: Mail,
    },
    {
      label: "Nomor Telepon",
      value: profile?.phone || "Belum diisi",
      icon: Phone,
    },
    {
      label: "Alamat",
      value: profile?.address || "Belum diisi",
      icon: MapPin,
    },
    {
      label: "Pekerjaan",
      value: profile?.occupation || "Belum diisi",
      icon: BriefcaseBusiness,
    },
    {
      label: "Tanggal Lahir",
      value: formatDate(profile?.birth_date || null),
      icon: CalendarDays,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f6f3] px-4 py-7 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl">

        {/* Page Header */}
        <div className="mb-8">
          <Link
            href="/admin/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#173d30]"
          >
            <ArrowLeft size={17} />
            Kembali ke Dashboard
          </Link>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#a58b50]">
                Pengaturan Akun
              </p>

              <h1 className="text-3xl font-bold tracking-tight text-[#173d30] md:text-4xl">
                Profil Admin
              </h1>

              <p className="mt-2 text-sm text-gray-500 md:text-base">
                Kelola informasi pribadi dan identitas akun administrator.
              </p>
            </div>

            <Link
              href="/admin/profil/edit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173d30] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#24523f] hover:shadow-md"
            >
              <Pencil size={16} />
              Edit Profil
            </Link>
          </div>
        </div>

        {/* Main Profile Card */}
        <section className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm">

          {/* Banner */}
          <div className="relative h-44 overflow-hidden bg-[#173d30] md:h-52">
            <div className="absolute inset-0 bg-gradient-to-r from-[#102f26] via-[#194534] to-[#285b43]" />

            <div className="absolute -right-10 -top-28 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-2 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div className="absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-[#d8b76a]/10 blur-3xl" />

            <div className="absolute bottom-6 left-7 md:bottom-8 md:left-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e3c982]">
                Cakrawala Garda
              </p>
              <p className="mt-2 text-lg font-medium text-white/90 md:text-xl">
                Administrator Account
              </p>
            </div>
          </div>

          {/* Identity */}
          <div className="px-6 pb-7 md:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

              {/* Avatar */}
              <div className="-mt-12 shrink-0">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={`Foto profil ${fullName}`}
                    className="h-28 w-28 rounded-2xl border-4 border-white bg-white object-cover shadow-lg md:h-32 md:w-32"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-[#d8b76a] text-4xl font-bold text-[#173d30] shadow-lg md:h-32 md:w-32 md:text-5xl">
                    {initial}
                  </div>
                )}
              </div>

              {/* Name and Role */}
              <div className="min-w-0 flex-1 pt-1 sm:pt-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <h2 className="break-words text-2xl font-bold text-gray-900 md:text-3xl">
                      {fullName}
                    </h2>

                    <p className="mt-1 break-all text-sm text-gray-500">
                      {user.email}
                    </p>
                  </div>

                  <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#e9dfc5] bg-[#fbf8ef] px-4 py-2 text-xs font-bold text-[#806a35]">
                    <ShieldCheck size={16} />
                    {isSuperAdmin ? "Super Admin" : "Admin Yayasan"}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                  <CheckCircle2 size={15} className="text-emerald-600" />
                  Akun administrator terdaftar
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="my-8 border-t border-gray-100" />

            {/* Personal Information */}
            <div>
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ee] text-[#285642]">
                    <Contact size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      Informasi Pribadi
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Informasi dasar akun administrator
                    </p>
                  </div>
                </div>

                <Link
                  href="/admin/profil/edit"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#285642] transition hover:text-[#a18443]"
                >
                  Ubah informasi
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {details.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="group flex min-h-[112px] items-start gap-4 rounded-2xl border border-gray-100 bg-[#fafbf9] p-5 transition hover:border-[#dce7dd] hover:bg-[#f5f8f4]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf0eb] text-[#285642] transition group-hover:bg-[#dce9df]">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 pt-0.5">
                        <p className="text-xs font-medium text-gray-400">
                          {item.label}
                        </p>

                        <p className="mt-2 break-words text-sm font-semibold leading-relaxed text-gray-800">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Access Information */}
            <div className="mt-8 rounded-2xl border border-[#e9e1cf] bg-[#fbf9f3] p-5 md:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f0e9d8] text-[#92783d]">
                  <ShieldCheck size={21} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#514323]">
                    Hak Akses Administrator
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#756747]">
                    Akun ini memiliki hak akses{" "}
                    <strong>
                      {isSuperAdmin ? "Super Admin" : "Admin Yayasan"}
                    </strong>
                    . Hak akses menentukan fitur dan pengelolaan yang dapat
                    dilakukan melalui panel administrasi Cakrawala Garda.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Bottom Note */}
        <p className="mt-5 text-center text-xs text-gray-400">
          Cakrawala Garda · Panel Administrasi
        </p>
      </div>
    </main>
  );
}
