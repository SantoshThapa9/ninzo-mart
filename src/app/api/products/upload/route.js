import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_type,is_suspended")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;
    if (
      profile.account_type !== "seller" ||
      profile.is_suspended
    ) {
      return NextResponse.json(
        { error: "Seller account required" },
        { status: 403 },
      );
    }

    const formData = await request.formData();
    const files = formData
      .getAll("images")
      .filter(
        (value) =>
          value &&
          typeof value === "object" &&
          typeof value.arrayBuffer === "function" &&
          typeof value.name === "string",
      );
    if (!files.length) {
      return NextResponse.json(
        { error: "Select at least one image." },
        { status: 400 },
      );
    }
    if (files.length > 8) {
      return NextResponse.json(
        { error: "You can upload up to eight images." },
        { status: 400 },
      );
    }

    const adminClient = createAdminClient();
    const urls = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: `${file.name} is not a supported image.` },
          { status: 400 },
        );
      }
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: `${file.name} is larger than 5 MB.` },
          { status: 400 },
        );
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeExtension = extension.replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${user.id}/${randomUUID()}.${safeExtension}`;
      const { error: uploadError } = await adminClient.storage
        .from("products-image")
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) throw uploadError;

      const { data } = adminClient.storage
        .from("products-image")
        .getPublicUrl(path);
      if (data?.publicUrl) urls.push(data.publicUrl);
    }

    return NextResponse.json({ urls });
  } catch (error) {
    console.error("Product image upload failed:", error);
    if (error.message?.includes("server-only secret key")) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Failed to upload product images" },
      { status: 500 },
    );
  }
}
