
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Profil Saya | Portal Anggota",
  description: "Informasi profil anggota Yayasan Cakrawala Garda Indonesia.",
};

function formatDate(date: string | null) {
  if (!date) return "Belum diisi";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "Belum diisi";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function ProfileItem({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="border-b border-[#e5e8e2] py-4 last:border-0">
      <p className="text-xs font-medium text-[#8a938d]">{label}</p>
      <p className="mt-2 break-words text-sm font-semibold text-[#26332e]">
        {value?.trim() || "Belum diisi"}
      </p>
    </div>
  );
}

export default async function MemberProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/anggota/login");
  }

  const { data: application, error: applicationError } = await supabase
    .from("membership_applications")
    .select("status")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (applicationError || !application || application.status !== "approved") {
    redirect("/anggota/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, phone, avatar_url, address, occupation, birth_date")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Gagal mengambil profil anggota:", profileError);
  }

  const name = profile?.full_name || user.user_metadata?.full_name || "Anggota";
  const initial = name.trim().charAt(0).toUpperCase() || "A";

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      <div className="container py-10">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">

          {/* SIDEBAR */}
          <aside className="h-fit rounded-2xl border border-[#e5e8e2] bg-white p-5">
            <div className="mb-7 border-b border-[#e5e8e2] pb-5">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#153f32] text-xl font-bold text-white">
                {profile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar_url}
                    alt="Foto profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initial
                )}
              </div>

              <h2 className="mt-3 font-bold text-[#153f32]">{name}</h2>

              <p className="mt-1 text-xs text-[#6b756f]">
                Anggota Yayasan
              </p>
            </div>

            <nav className="space-y-2 text-sm">
              <Link
                href="/anggota/dashboard"
                className="block rounded-lg px-4 py-3 text-[#6b756f] transition hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Dashboard
              </Link>

              <Link
                href="/anggota/profil"
                className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white"
              >
                Profil Saya
              </Link>

              <Link
                href="/program"
                className="block rounded-lg px-4 py-3 text-[#6b756f] transition hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Program Yayasan
              </Link>

              <Link
                href="/kegiatan"
                className="block rounded-lg px-4 py-3 text-[#6b756f] transition hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Kegiatan
              </Link>

              <div className="my-4 border-t border-[#e5e8e2]" />

              <form action="/anggota/logout" method="POST">
                <button
                  type="submit"
                  className="block w-full rounded-lg px-4 py-3 text-left text-red-600 transition hover:bg-red-50"
                >
                  Keluar
                </button>
              </form>
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <section className="space-y-6">

            {/* PAGE HEADER */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#b18d42]">
                Area Anggota
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
                Profil Saya
              </h1>

              <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                Informasi identitas dan data pribadi yang terdaftar sebagai
                anggota Yayasan Cakrawala Garda Indonesia.
              </p>
            </div>

            {/* PROFILE CARD */}
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 sm:p-8">
              <div className="flex flex-col gap-5 border-b border-[#e5e8e2] pb-6 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#153f32] text-3xl font-bold text-white">
                  {profile?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatar_url}
                      alt="Foto profil"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>

                <div className="flex-1">
                  <h2 className="text-xl font-bold text-[#153f32]">
                    {name}
                  </h2>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    {user.email || "Email tidak tersedia"}
                  </p>

                  <span className="mt-3 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Anggota Aktif
                  </span>
                </div>

                <Link
                  href="/anggota/profil/edit"
                  className="inline-flex items-center justify-center rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26]"
                >
                  Edit Profil
                </Link>
              </div>

              {/* INFORMASI PRIBADI */}
              <div className="pt-7">
                <div className="mb-3">
                  <h3 className="font-bold text-[#153f32]">
                    Informasi Pribadi
                  </h3>
                  <p className="mt-1 text-sm text-[#6b756f]">
                    Informasi dasar mengenai identitas anggota.
                  </p>
                </div>

                <div className="grid gap-x-10 sm:grid-cols-2">
                  <ProfileItem
                    label="Nama Lengkap"
                    value={profile?.full_name || name}
                  />

                  <ProfileItem
                    label="Alamat Email"
                    value={user.email || null}
                  />

                  <ProfileItem
                    label="Nomor WhatsApp"
                    value={profile?.phone}
                  />

                  <ProfileItem
                    label="Tanggal Lahir"
                    value={formatDate(profile?.birth_date ?? null)}
                  />

                  <ProfileItem
                    label="Pekerjaan"
                    value={profile?.occupation}
                  />

                  <div className="sm:col-span-2">
                    <ProfileItem
                      label="Alamat Lengkap"
                      value={profile?.address}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SECURITY CARD */}
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 sm:p-8">
              <h3 className="font-bold text-[#153f32]">
                Keamanan Akun
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                Informasi akun anggota dilindungi melalui sistem autentikasi
                Yayasan Cakrawala Garda Indonesia.
              </p>

              <Link
                href="/anggota/profil/edit"
                className="mt-5 inline-flex rounded-lg border border-[#153f32] px-5 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#153f32] hover:text-white"
              >
                Kelola Informasi Profil
              </Link>
            </div>

          </section>
        </div>
      </div>
    </main>
  );
}
