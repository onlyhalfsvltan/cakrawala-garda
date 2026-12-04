
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  let response = NextResponse.next({ request });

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

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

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

  // Jika belum login.
  if (authError || !user) {
    if (pathname === "/admin/login") {
      return response;
    }

    return redirectWithCookies("/admin/login");
  }

  // Periksa role admin dan super_admin.
  const { data: adminRole, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"])
    .limit(1)
    .maybeSingle();

  // Jika bukan administrator.
  if (roleError || !adminRole) {
    await supabase.auth.signOut();
    return redirectWithCookies("/");
  }

  // Jika admin biasa mencoba membuka halaman khusus Super Admin.
  if (
    pathname.startsWith("/admin/administrator") &&
    adminRole.role !== "super_admin"
  ) {
    return redirectWithCookies("/admin/dashboard");
  }

  // Jika admin biasa mencoba membuka halaman registrasi admin.
  if (
    pathname.startsWith("/admin/register") &&
    adminRole.role !== "super_admin"
  ) {
    return redirectWithCookies("/admin/dashboard");
  }

  // Jika sudah login, arahkan dari halaman login ke dashboard.
  if (pathname === "/admin/login") {
    return redirectWithCookies("/admin/dashboard");
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
