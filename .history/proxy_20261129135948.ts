
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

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

  // Fungsi untuk mengalihkan halaman sekaligus membawa cookie terbaru.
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

  // Periksa sesi pengguna.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Jika pengguna belum login.
  if (authError || !user) {
    // Halaman login boleh diakses tanpa autentikasi.
    if (pathname === "/admin/login") {
      return response;
    }

    // Halaman admin lainnya membutuhkan login.
    return redirectWithCookies("/admin/login");
  }

  // Periksa apakah pengguna memiliki role administrator.
  const { data: adminRole, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  // Jika pengguna bukan administrator.
  if (roleError || !adminRole) {
    await supabase.auth.signOut();

    // Pengguna non-admin tidak boleh masuk ke halaman admin.
    if (pathname === "/admin/login") {
      return redirectWithCookies("/");
    }

    return redirectWithCookies("/");
  }

  // Jika sudah login sebagai admin dan membuka halaman login,
  // langsung arahkan ke dashboard.
  if (pathname === "/admin/login") {
    return redirectWithCookies("/admin/dashboard");
  }

  // Pengguna sudah terautentikasi sebagai administrator.
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
