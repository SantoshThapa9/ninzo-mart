import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongoClient";
import products from "@/data/products";

export async function POST() {
  try {
    const client = await clientPromise;
    const db = client.db("Geer");
    const collection = db.collection("Products");

    // Fetch existing product names
    const existing = await collection
      .find({}, { projection: { name: 1 } })
      .toArray();
    const existingNames = new Set(existing.map((p) => p.name));

    // Filter out duplicates
    const newProducts = products.filter((p) => !existingNames.has(p.name));

    // Insert new products
    if (newProducts.length > 0) {
      await collection.insertMany(newProducts);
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
