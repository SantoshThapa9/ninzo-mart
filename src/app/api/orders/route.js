import { NextResponse } from "next/server";
import connectDB from "@/lib/mongoose";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import User from "@/models/User";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    await connectDB();

    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      orders: orders.map((order) => ({
        id: order._id.toString(),
        status: order.status,
        total: order.total,
        paymentId: order.paymentId,
        tracking: order.tracking,
        createdAt: order.createdAt,
        itemCount: order.items?.length || 0,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch orders" },
      { status: 500 },
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, items = [], total, contactInfo, paymentId, paymentMethod = "online" } = body ?? {};

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    if (!Array.isArray(items) || !items.length) {
      return NextResponse.json({ error: "Items are required" }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const productIds = items.map((item) => item.productId || item.id).filter(Boolean);
    const products = await Product.find({ _id: { $in: productIds } }).lean();
    const productMap = new Map(products.map((product) => [product._id.toString(), product]));

    const normalizedItems = items.map((item) => {
      const productId = item.productId || item.id;
      const product = productMap.get(productId?.toString());

      return {
        product: productId,
        name: product?.name || item.name || "Product",
        price: Number(product?.price ?? item.price ?? 0),
        quantity: Number(item.quantity || 1),
        imageUrl: product?.imageUrl || item.imageUrl || "",
      };
    });

    const order = await Order.create({
      user: user._id,
      items: normalizedItems,
      total: Number(total || 0),
      currency: "INR",
      status: "processing",
      paymentId: paymentId || "",
      paymentMethod,
      contactInfo,
      tracking: "Order confirmed",
    });

    await Cart.deleteMany({ user: user._id });

    return NextResponse.json({
      message: "Order created successfully",
      order: {
        id: order._id.toString(),
        status: order.status,
        total: order.total,
        paymentId: order.paymentId,
      },
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 },
    );
  }
}
