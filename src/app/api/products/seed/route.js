import { NextResponse } from "next/server";
import products from "@/data/products";
import connectDB from "@/lib/mongoose";
import Product from "@/models/Product";

export async function POST() {
  try {
    await connectDB();

    const existing = await Product.find({}, "name").lean();
    const existingNames = new Set(existing.map((p) => p.name));

    const newProducts = products.filter((p) => !existingNames.has(p.name));

    if (newProducts.length) {
      await Product.insertMany(newProducts);
    }

    return NextResponse.json({
      message: "Database seeded",
      count: newProducts.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Seeding failed", details: err.message },
      { status: 500 }
    );
  }
}
