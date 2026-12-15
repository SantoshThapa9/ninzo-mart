import { NextResponse } from "next/server";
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

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_type")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;
    if (profile.account_type !== "seller") {
      return NextResponse.json({ error: "Seller account required" }, { status: 403 });
    }

    const { data, error } = await supabase
      .from("order_items")
      .select(
        "id,order_id,product_id,name,price,quantity,image_url,order:orders!inner(id,status,currency,contact_info,tracking,created_at)",
      )
      .eq("seller_id", user.id)
      .order("created_at", { referencedTable: "orders", ascending: false });
    if (error) throw error;

    return NextResponse.json({
      items: (data || []).map((item) => ({
        id: item.id,
        orderId: item.order_id,
        productId: item.product_id,
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity,
        imageUrl: item.image_url,
        order: item.order,
      })),
    });
  } catch (error) {
    console.error("Seller order list failed:", error);
    return NextResponse.json(
      { error: "Failed to load seller orders" },
      { status: 500 },
    );
  }
}
