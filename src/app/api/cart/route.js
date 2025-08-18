import connectDB from "@/lib/mongoose";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await connectDB();
    const { userId, productId, quantity } = await req.json();

    const user = await User.findById(userId);
    if (!user)
      return NextResponse.json({ message: "User not found" }, { status: 404 });

    // Check if product is already in cart
    const existingItem = user.cart.find(
      (item) => item.productId.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity || 1;
    } else {
      user.cart.push({ productId, quantity: quantity || 1 });
    }

    await user.save();

    return NextResponse.json({
      message: "Product added to cart",
      cart: user.cart,
    });
  } catch (e) {
    console.error("Add to cart error:", e);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
