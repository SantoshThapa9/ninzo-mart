import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getAuthenticatedUser() {
  const supabase = await createClient();
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error) throw error;
    return { supabase, user };
  } catch (error) {
    if (
      error?.name === "AuthSessionMissingError" ||
      error?.message?.includes("Auth session missing")
    ) {
      return { supabase, user: null };
    }
    throw error;
  }
}

export async function GET() {
  try {
    const { supabase, user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) throw error;

    return NextResponse.json({
      addresses: (data || []).map((address) => ({
        id: address.id,
        fullName: address.full_name,
        phoneNumber: address.phone_number,
        addressLine1: address.address_line1,
        addressLine2: address.address_line2,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      })),
    });
  } catch (error) {
    console.error("GET addresses error:", error);
    return NextResponse.json(
      { error: "Failed to fetch addresses" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { supabase, user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const address = {
      user_id: user.id,
      full_name: String(body.fullName || "").trim(),
      phone_number: String(body.phoneNumber || "").trim(),
      address_line1: String(body.addressLine1 || "").trim(),
      address_line2: String(body.addressLine2 || "").trim(),
      city: String(body.city || "").trim(),
      state: String(body.state || "").trim(),
      pincode: String(body.pincode || "").trim(),
    };

    if (
      !address.full_name ||
      !address.phone_number ||
      !address.address_line1 ||
      !address.city ||
      !address.state ||
      !address.pincode
    ) {
      return NextResponse.json(
        { error: "Address fields are required" },
        { status: 400 },
      );
    }

    const { data: existingAddress, error: lookupError } = await supabase
      .from("addresses")
      .select("id")
      .eq("user_id", address.user_id)
      .eq("full_name", address.full_name)
      .eq("phone_number", address.phone_number)
      .eq("address_line1", address.address_line1)
      .eq("address_line2", address.address_line2)
      .eq("city", address.city)
      .eq("state", address.state)
      .eq("pincode", address.pincode)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existingAddress) {
      return NextResponse.json(
        { address: existingAddress, duplicate: true },
        { status: 200 },
      );
    }

    const { data, error } = await supabase
      .from("addresses")
      .insert(address)
      .select("id")
      .single();
    if (error) throw error;

    return NextResponse.json({ address: data }, { status: 201 });
  } catch (error) {
    console.error("POST address error:", error);
    return NextResponse.json(
      { error: "Failed to save address" },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const addressId = searchParams.get("addressId");
    if (!addressId) {
      return NextResponse.json(
        { error: "A valid addressId is required" },
        { status: 400 },
      );
    }

    const { supabase, user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const { error } = await supabase
      .from("addresses")
      .delete()
      .eq("id", addressId)
      .eq("user_id", user.id);
    if (error) throw error;

    return NextResponse.json({ message: "Address deleted" });
  } catch (error) {
    console.error("DELETE address error:", error);
    return NextResponse.json(
      { error: "Failed to delete address" },
      { status: 500 },
    );
  }
}
