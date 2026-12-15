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

    const { data, error } = await supabase
      .from("profiles")
      .select("id,name,image,account_type,is_suspended,store_name,store_description,created_at")
      .in("account_type", ["user", "seller"])
      .order("created_at", { ascending: false });
    if (error) throw error;

    return NextResponse.json({ accounts: data || [] });
  } catch (error) {
    console.error("Admin seller list failed:", error);
    return NextResponse.json(
      { error: "Failed to load marketplace accounts" },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { userId, role, storeName = "", storeDescription = "" } = body || {};
    if (typeof body?.suspended === "boolean") {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          userId || "",
        )
      ) {
        return NextResponse.json({ error: "Invalid account update" }, { status: 400 });
      }

      const supabase = await createClient();
      const admin = await getVerifiedAdmin(supabase);
      if (!admin) {
        return NextResponse.json({ error: "Verified admin access required" }, { status: 403 });
      }

      const adminClient = createAdminClient();
      const { data: updatedProfile, error } = await adminClient
        .from("profiles")
        .update({
          is_suspended: body.suspended,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId)
        .in("account_type", ["user", "seller"])
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!updatedProfile) {
        return NextResponse.json(
          { error: "Customer or seller account was not found" },
          { status: 409 },
        );
      }

      return NextResponse.json({ message: "Account suspension updated" });
    }

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        userId || "",
      ) ||
      !["user", "seller"].includes(role) ||
      (role === "seller" && !String(storeName).trim())
    ) {
      return NextResponse.json({ error: "Invalid account update" }, { status: 400 });
    }

    const supabase = await createClient();
    const admin = await getVerifiedAdmin(supabase);
    if (!admin) {
      return NextResponse.json({ error: "Verified admin access required" }, { status: 403 });
    }

    const adminClient = createAdminClient();
    if (role === "seller") {
      const { data: application, error: applicationError } = await adminClient
        .from("seller_applications")
        .select("user_id")
        .eq("user_id", userId)
        .eq("status", "approved")
        .maybeSingle();
      if (applicationError) throw applicationError;
      if (!application) {
        return NextResponse.json(
          { error: "Seller applications must be approved before activation" },
          { status: 409 },
        );
      }
    }

    const profileUpdate = {
      account_type: role,
      updated_at: new Date().toISOString(),
    };
    if (role === "seller") {
      profileUpdate.store_name = String(storeName).trim();
      profileUpdate.store_description = String(storeDescription).trim();
    }

    const { data: updatedProfile, error } = await adminClient
      .from("profiles")
      .update(profileUpdate)
      .eq("id", userId)
      .in("account_type", ["user", "seller"])
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!updatedProfile) {
      return NextResponse.json(
        { error: "Account profile was not found" },
        { status: 409 },
      );
    }

    return NextResponse.json({ message: "Account updated" });
  } catch (error) {
    console.error("Admin account update failed:", error);
    return NextResponse.json(
      { error: "Failed to update marketplace account" },
      { status: 500 },
    );
  }
}
