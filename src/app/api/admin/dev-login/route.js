import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { signAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth";

// LOCAL DEV ONLY. This file is listed in .git/info/exclude so it is never committed.
// Open http://localhost:3000/api/admin/dev-login to get a super admin session without OTP.
// It does nothing unless `next dev` is running AND DEV_SKIP_ADMIN_OTP=true is set in .env.local.
export const dynamic = "force-dynamic";

export async function GET(request) {
  const enabled = process.env.NODE_ENV === "development" && process.env.DEV_SKIP_ADMIN_OTP === "true";
  if (!enabled) return new NextResponse("Not found", { status: 404 });

  const host = new URL(request.url).hostname;
  if (host !== "localhost" && host !== "127.0.0.1") return new NextResponse("Not found", { status: 404 });

  try {
    const username = (process.env.SUPER_ADMIN_USERNAME || "superadmin").trim().toLowerCase();
    const { data: admin } = await supabaseAdmin
      .from("admins")
      .select("id, username, is_active")
      .eq("username", username)
      .maybeSingle();

    if (!admin || !admin.is_active) return new NextResponse("Admin not found or inactive", { status: 404 });

    const token = signAdminToken({ admin_id: admin.id, username: admin.username });
    const res = NextResponse.redirect(new URL("/super-admin/dashboard", request.url));
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch (err) {
    console.error("Dev login error:", err.message);
    return new NextResponse("Server error", { status: 500 });
  }
}
