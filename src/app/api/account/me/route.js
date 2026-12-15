import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    let user;
    try {
      const result = await supabase.auth.getUser();
      user = result.data?.user;
      if (result.error) throw result.error;
    } catch (error) {
      if (
        error?.name === "AuthSessionMissingError" ||
        error?.message?.includes("Auth session missing")
      ) {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 },
        );
      }
      throw error;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_type,is_suspended,store_name,store_description")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;

    return NextResponse.json({
      profile,
      adminVerified:
        profile.account_type === "admin" && !profile.is_suspended,
    });
  } catch (error) {
    console.error("Account profile lookup failed:", error);
    return NextResponse.json(
      { error: "Failed to load account profile" },
      { status: 500 },
    );
  }
}
