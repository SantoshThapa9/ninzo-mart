import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { data: application, error } = await supabase
      .from("seller_applications")
      .select("store_name,store_description,status,created_at,reviewed_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;

    return NextResponse.json({ application });
  } catch (error) {
    console.error("Seller application lookup failed:", error);
    return NextResponse.json(
      { error: "Failed to load seller application" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const storeName =
      typeof body?.storeName === "string" ? body.storeName.trim() : "";
    const storeDescription =
      typeof body?.storeDescription === "string"
        ? body.storeDescription.trim()
        : "";
    if (!storeName || storeName.length > 100 || storeDescription.length > 2000) {
      return NextResponse.json(
        { error: "Enter a store name (up to 100 characters) and a description under 2,000 characters." },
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
      .select("account_type,is_suspended")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;
    if (profile.is_suspended) {
      return NextResponse.json({ error: "This account is suspended" }, { status: 403 });
    }
    if (profile.account_type !== "user") {
      return NextResponse.json(
        { error: "Only customer accounts can apply to sell" },
        { status: 409 },
      );
    }

    const { data: currentApplication, error: applicationError } = await supabase
      .from("seller_applications")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();
    if (applicationError) throw applicationError;
    if (currentApplication?.status === "pending") {
      return NextResponse.json(
        { error: "Your seller application is already under review" },
        { status: 409 },
      );
    }
    if (currentApplication?.status === "approved") {
      return NextResponse.json(
        { error: "This account already has seller access" },
        { status: 409 },
      );
    }

    const { data: savedApplication, error: saveError } = await createAdminClient()
      .from("seller_applications")
      .upsert(
        {
          user_id: user.id,
          store_name: storeName,
          store_description: storeDescription,
          status: "pending",
          created_at: new Date().toISOString(),
          reviewed_at: null,
        },
        { onConflict: "user_id" },
      )
      .select("store_name,store_description,status,created_at,reviewed_at")
      .single();
    if (saveError) throw saveError;

    return NextResponse.json(
      {
        application: savedApplication,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Seller application submission failed:", error);
    if (error.message?.includes("server-only secret key")) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Failed to submit seller application" },
      { status: 500 },
    );
  }
}
