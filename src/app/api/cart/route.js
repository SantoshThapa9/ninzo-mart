import { NextResponse } from "next/server";
import connectDB from "@/lib/mongoose";
import Cart from "@/models/Cart";
import User from "@/models/User";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    await connectDB();

    const cart = await Cart.findOne({ user: userId }).populate(
      "items.product",
      "name price imageUrl category series description inStock",
    );

    return NextResponse.json({ cart: cart || { user: userId, items: [] } });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch cart" },
      { status: 500 },
    );
  }
}

export async function POST(req) {
  try {
    const { userId, productId, quantity = 1 } = await req.json();

    if (!userId || !productId) {
      return NextResponse.json(
        { error: "userId and productId are required" },
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let cart = await Cart.findOne({ user: user._id });
    if (!cart) {
      cart = await Cart.create({ user: user._id, items: [] });
    }

    const normalizedQuantity = Number(quantity) || 1;
    const existingItem = cart.items.find(
      (item) => item.product?.toString() === productId.toString(),
    );

    if (existingItem) {
      existingItem.quantity += normalizedQuantity;
    } else {
      cart.items.push({ product: productId, quantity: normalizedQuantity });
    }

    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate(
      "items.product",
      "name price imageUrl category series description inStock",
    );

    return NextResponse.json({
      message: "Product added to cart",
      cart: populatedCart,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to update cart" },
      { status: 500 },
    );
  }
}
