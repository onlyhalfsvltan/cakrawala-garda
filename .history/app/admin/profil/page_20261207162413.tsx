
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Contact,
  Edit,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function formatDate(value: string | null) {
  if (!value) return "-";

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

  if (!user) {
    redirect("/anggota/login");
  }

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
      icon: User,
    },
    {
      label: "Email",
      value: user.email || "-",
      icon: Mail,
    },
    {
      label: "Nomor Telepon",
      value: profile?.phone || "-",
      icon: Phone,
    },
    {
      label: "Alamat",
      value: profile?.address || "-",
      icon: MapPin,
    },
    {
      label: "Pekerjaan",
      value: profile?.occupation || "-",
      icon: BriefcaseBusiness,
    },
    {
      label: "Tanggal Lahir",
      value: formatDate(profile?.birth_date || null),
      icon: CalendarDays,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f6f4] p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#102f26]"
            >
              <ArrowLeft size={16} />
              Kembali ke Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-[#102f26] md:text-3xl">
              Profil Admin
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Informasi akun dan data pribadi administrator.
            </p>
          </div>

          <Link
            href="/admin/profil/edit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f26] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1b493b]"
          >
            <Edit size={16} />
            Edit Profil
          </Link>
        </div>

        {/* Profile Card */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-[#102f26] to-[#285642]" />

          <div className="px-6 pb-7 md:px-8">
            <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Foto profil admin"
                    className="h-28 w-28 rounded-2xl border-4 border-white bg-white object-cover shadow-md"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-[#d8b76a] text-4xl font-bold text-[#102f26] shadow-md">
                    {initial}
                  </div>
                )}

                <div className="pb-1">
                  <h2 className="text-xl font-bold text-gray-900">
                    {fullName}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {user.email}
                  </p>

                  <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#edf4ef] px-3 py-1.5 text-xs font-semibold text-[#24543c]">
                    <ShieldCheck size={14} />
                    {isSuperAdmin ? "Super Admin" : "Admin Yayasan"}
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="mt-9">
              <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-4">
                <Contact size={19} className="text-[#b3944f]" />
                <h3 className="font-bold text-gray-900">
                  Informasi Pribadi
                </h3>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {details.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf2ee] text-[#285642]">
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-500">
                          {item.label}
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Account Information */}
            <div className="mt-8 rounded-xl border border-[#e8e1d0] bg-[#faf8f2] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-[#a18443]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#514323]">
                    Informasi Hak Akses
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#756747]">
                    Akun Anda memiliki hak akses{" "}
                    <strong>
                      {isSuperAdmin ? "Super Admin" : "Admin Yayasan"}
                    </strong>
                    . Data profil ini terhubung dengan akun administrator
                    yang sedang digunakan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
