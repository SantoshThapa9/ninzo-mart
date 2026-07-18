import { NextResponse } from "next/server";
import connectDB from "@/lib/mongoose";
import Order from "@/models/Order";
import mongoose from "mongoose";

const normalizeOrder = (order) => ({
  id: order._id?.toString(),
  status: order.status,
  total: order.total,
  currency: order.currency,
  paymentId: order.paymentId,
  paymentMethod: order.paymentMethod,
  contactInfo: order.contactInfo,
  tracking: order.tracking,
  createdAt: order.createdAt,
  items: (order.items || []).map((item) => ({
    id: item.product?.toString?.() || item.product,
    productId: item.product?.toString?.() || item.product,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    imageUrl: item.imageUrl || "",
  })),
});

export async function GET(_req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    await connectDB();

    const order = await Order.findById(id).lean();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order: normalizeOrder(order) });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch order" },
      { status: 500 },
    );
  }
}
