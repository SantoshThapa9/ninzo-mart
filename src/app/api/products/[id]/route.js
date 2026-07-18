import connectDB from "@/lib/mongoose";
import Product from "@/models/Product";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(req, { params }) {
  try {
    const { id } = await params;

    await connectDB();

    let product = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id).lean();
    }

    if (!product) {
      product = await Product.findOne({
        $or: [{ slug: id }, { name: id }],
      }).lean();
    }

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const imageCandidates = [product.imageUrl, product.image]
      .concat(Array.isArray(product.images) ? product.images : [])
      .filter(Boolean);

    return NextResponse.json({
      ...product,
      price: Number(product.price ?? 0),
      newPrice: product.newPrice == null ? undefined : Number(product.newPrice),
      rating: Number(product.rating ?? 4.5),
      reviewCount: Number(product.reviewCount ?? 0),
      imageUrl: imageCandidates[0] || "",
      images: imageCandidates,
      category: product.category || "All",
      series: product.series || product.collection || "Classic",
      inStock: product.inStock ?? true,
    });
  } catch (error) {
    console.error("GET product error:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 },
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid product ID format" },
        { status: 400 },
      );
    }

    await connectDB();

    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("DELETE product error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 },
    );
  }
}
