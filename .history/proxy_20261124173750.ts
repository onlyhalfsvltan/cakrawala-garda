
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Halaman login tetap bisa diakses tanpa autentikasi.
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // 1. Periksa sesi pengguna melalui Supabase.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Fungsi untuk mengalihkan pengguna.
  const redirectWithCookies = (path: string) => {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = path;
    redirectUrl.search = "";

    const redirectResponse = NextResponse.redirect(redirectUrl);

    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  };

  // 2. Jika belum login, arahkan ke halaman login admin.
  if (authError || !user) {
    return redirectWithCookies("/admin/login");
  }

  // 3. Periksa role pengguna.
  const { data: adminRole, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  // 4. Tolak pengguna yang bukan administrator.
  if (roleError || !adminRole) {
    await supabase.auth.signOut();

    return redirectWithCookies("/");
  }

  // 5. Pengguna merupakan admin.
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
