
export async function GET(request: Request) {
  try {
    // 1. Validasi asal permintaan
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return NextResponse.json(
        { message: "Permintaan tidak diizinkan." },
        { status: 403 }
      );
    }

    // 2. Periksa sesi pengguna
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { message: "Sesi login tidak ditemukan." },
        { status: 401 }
      );
    }

    // 3. Pastikan hanya Super Admin yang dapat melihat daftar
    const { data: superAdminRole, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "super_admin")
      .maybeSingle();

    if (roleError || !superAdminRole) {
      return NextResponse.json(
        { message: "Hanya Super Admin yang dapat melihat aktivitas admin." },
        { status: 403 }
      );
    }

    // 4. Ambil data menggunakan service role
    const adminClient = createAdminClient();

    const { data: roles, error: rolesError } = await adminClient
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");

    if (rolesError) {
      throw rolesError;
    }

    const adminIds = [...new Set((roles || []).map((item) => item.user_id))];

    if (adminIds.length === 0) {
      return NextResponse.json({ administrators: [] });
    }

    // 5. Ambil profil administrator
    const { data: profiles, error: profilesError } = await adminClient
      .from("profiles")
      .select("id, full_name, phone, address, last_seen_at")
      .in("id", adminIds);

    if (profilesError) {
      throw profilesError;
    }

    // 6. Ambil email dari Supabase Auth
    const usersById = new Map<
      string,
      { email: string | null }
    >();

    let page = 1;
    const perPage = 1000;

    while (true) {
      const { data: users, error: usersError } =
        await adminClient.auth.admin.listUsers({
          page,
          perPage,
        });

      if (usersError) {
        throw usersError;
      }

      for (const authUser of users.users) {
        if (adminIds.includes(authUser.id)) {
          usersById.set(authUser.id, {
            email: authUser.email || null,
          });
        }
      }

      if (users.users.length < perPage) {
        break;
      }

      page++;
    }

    // 7. Gabungkan data administrator
    const now = Date.now();

    const administrators = (profiles || []).map((profile) => {
      const lastSeen = profile.last_seen_at
        ? new Date(profile.last_seen_at).getTime()
        : null;

      const isOnline =
        lastSeen !== null &&
        now - lastSeen >= 0 &&
        now - lastSeen <= 120_000;

      return {
        id: profile.id,
        name: profile.full_name || "Nama belum tersedia",
        email: usersById.get(profile.id)?.email || "-",
        phone: profile.phone || "-",
        address: profile.address || "-",
        last_seen_at: profile.last_seen_at,
        is_online: isOnline,
      };
    });

    return NextResponse.json({
      administrators,
    });
  } catch (error) {
    console.error("Get administrator activity error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data aktivitas administrator." },
      { status: 500 }
    );
  }
}
