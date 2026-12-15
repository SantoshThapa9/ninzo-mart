import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getVerifiedAdmin } from "@/lib/supabase/adminAccess";

export async function GET() {
  try {
    const supabase = await createClient();
    const admin = await getVerifiedAdmin(supabase);
    if (!admin) {
      return NextResponse.json({ error: "Verified admin access required" }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const { data: applications, error } = await adminClient
      .from("seller_applications")
      .select(
        "user_id,store_name,store_description,status,created_at",
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true });
    if (error) throw error;

    const userIds = (applications || []).map((application) => application.user_id);
    let profilesById = {};
    if (userIds.length) {
      const { data: profiles, error: profileError } = await adminClient
        .from("profiles")
        .select("id,name")
        .in("id", userIds);
      if (profileError) throw profileError;
      profilesById = Object.fromEntries(
        (profiles || []).map((profile) => [profile.id, profile]),
      );
    }

    return NextResponse.json({
      applications: (applications || []).map((application) => ({
        ...application,
        profiles: profilesById[application.user_id] || null,
      })),
    });
  } catch (error) {
    console.error("Admin seller application list failed:", error);
    return NextResponse.json(
      { error: "Failed to load seller applications" },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        body?.userId || "",
      ) ||
      !["approved", "rejected"].includes(body?.decision)
    ) {
      return NextResponse.json(
        { error: "A valid user and review decision are required" },
        { status: 400 },
      );
    }

    const supabase = await createClient();
    const admin = await getVerifiedAdmin(supabase);
    if (!admin) {
      return NextResponse.json({ error: "Verified admin access required" }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const { data: application, error: applicationError } = await adminClient
      .from("seller_applications")
      .select("store_name,store_description,status")
      .eq("user_id", body.userId)
      .eq("status", "pending")
      .maybeSingle();
    if (applicationError) throw applicationError;
    if (!application) {
      return NextResponse.json(
        { error: "Pending seller application was not found" },
        { status: 409 },
      );
    }

    if (body.decision === "approved") {
      const { data: updatedProfile, error: profileError } = await adminClient
        .from("profiles")
        .update({
          account_type: "seller",
          store_name: application.store_name,
          store_description: application.store_description,
          updated_at: new Date().toISOString(),
        })
        .eq("id", body.userId)
        .eq("account_type", "user")
        .eq("is_suspended", false)
        .select("id")
        .maybeSingle();
      if (profileError) throw profileError;
      if (!updatedProfile) {
        return NextResponse.json(
          { error: "Only active customer accounts can be approved" },
          { status: 409 },
        );
      }
    }

    const { error: reviewError } = await adminClient
      .from("seller_applications")
      .update({
        status: body.decision,
        reviewed_at: new Date().toISOString(),
      })
      .eq("user_id", body.userId)
      .eq("status", "pending");
    if (reviewError) throw reviewError;

    return NextResponse.json({ message: "Seller application reviewed" });
  } catch (error) {
    console.error("Seller application review failed:", error);
    const conflict =
      error.message?.includes("Pending seller application") ||
      error.message?.includes("Only active customer accounts");
    return NextResponse.json(
      {
        error: conflict
          ? error.message
          : "Failed to review seller application",
      },
      { status: conflict ? 409 : 500 },
    );
  }
}
