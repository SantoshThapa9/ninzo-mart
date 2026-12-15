import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyConfiguredRoleCode } from "@/lib/accountRoles";

export async function POST(request) {
  try {
    const { accessPassword } = await request.json();
    if (typeof accessPassword !== "string" || !accessPassword) {
      return NextResponse.json(
        { error: "Admin access code is required" },
        { status: 400 },
      );
    }
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_type")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;
    if (profile.account_type !== "admin") {
      return NextResponse.json({ error: "Admin account required" }, { status: 403 });
    }

    if (!verifyConfiguredRoleCode("admin", accessPassword)) {
      return NextResponse.json(
        { error: "Invalid admin access code" },
        { status: 401 },
      );
    }

    const {
      data: { claims },
      error: claimsError,
    } = await supabase.auth.getClaims();
    if (claimsError) throw claimsError;
    if (claims?.sub !== user.id || typeof claims?.session_id !== "string") {
      return NextResponse.json(
        { error: "A valid admin session is required" },
        { status: 401 },
      );
    }

    const adminClient = createAdminClient();
    const { error: sessionError } = await adminClient.rpc(
      "register_admin_access",
      {
        p_user_id: user.id,
        p_session_id: claims.session_id,
      },
    );
    if (sessionError) throw sessionError;

    return NextResponse.json({ verified: true });
  } catch (error) {
    console.error("Admin access verification failed:", error);
    if (
      error.message?.includes("is not configured") ||
      error.message?.includes("server-only secret key")
    ) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Failed to verify admin access" },
      { status: 500 },
    );
  }
}
