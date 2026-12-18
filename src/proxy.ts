import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { roleFromPath, roleHome, type Role } from "@/lib/roles";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isDashboard = pathname.startsWith("/dashboard");

  const loginPathFor = (path: string) => (path.startsWith("/dashboard/admin") ? "/admin" : path.startsWith("/dashboard/guru") ? "/masuk/guru" : "/masuk/orang-tua");

  if (!url || !key) {
    if (isDashboard) {
      const to = request.nextUrl.clone();
      to.pathname = loginPathFor(pathname);
      to.search = "?info=belum-dikonfigurasi";
      return NextResponse.redirect(to);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser memvalidasi token ke server Auth (bukan sekadar membaca cookie).
  const { data: { user } } = await supabase.auth.getUser();

  if (isDashboard) {
    if (!user) {
      const to = request.nextUrl.clone();
      to.pathname = loginPathFor(pathname);
      to.search = `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(to);
    }
    const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).single();
    const role = profile?.role as Role | undefined;
    if (!role || !profile?.is_active) {
      const to = request.nextUrl.clone();
      to.pathname = loginPathFor(pathname);
      to.search = "?info=akun-nonaktif";
      return NextResponse.redirect(to);
    }
    const required = roleFromPath(pathname);
    if (pathname === "/dashboard" || (required && required !== role)) {
      const to = request.nextUrl.clone();
      to.pathname = roleHome[role];
      to.search = "";
      return NextResponse.redirect(to);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-touch-icon.png|logo.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
