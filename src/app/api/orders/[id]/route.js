import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const isUuid = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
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

    const { data: order, error } = await supabase
      .from("orders")
      .select(
        "id,status,total,currency,payment_id,payment_method,contact_info,tracking,created_at,items:order_items(id,product_id,name,price,quantity,image_url)",
      )
      .eq("id", id)
      .single();
    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json({
      order: {
        id: order.id,
        status: order.status,
        total: Number(order.total),
        currency: order.currency,
        paymentId: order.payment_id,
        paymentMethod: order.payment_method,
        contactInfo: order.contact_info,
        tracking: order.tracking,
        createdAt: order.created_at,
        items:
          (order.items || []).length > 0
            ? order.items.map((item) => ({
                id: item.product_id || item.id,
                productId: item.product_id,
                name: item.name,
                price: Number(item.price),
                quantity: item.quantity,
                imageUrl: item.image_url || "",
              }))
            : (order.contact_info?.testingItems || []).map((item, index) => ({
                id: item.productId || `testing-item-${index}`,
                productId: item.productId,
                name: item.name,
                price: Number(item.price),
                quantity: item.quantity,
                imageUrl: item.imageUrl || "",
              })),
      },
    });
  } catch (error) {
    console.error("GET order error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 },
    );
  }
}
