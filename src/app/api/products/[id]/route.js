import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongoClient";
import { ObjectId } from "mongodb";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(req, context) {
  try {
    const { id } = await context.params;
    const client = await clientPromise;
    const db = client.db("Geer");
    const productsCollection = db.collection("Products");

    const product = await productsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, context) {
  try {
    const { id } = await context.params;

    const client = await clientPromise;
    const db = client.db("Geer");
    const productsCollection = db.collection("Products");

    const deleteResult = await productsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (deleteResult.deletedCount === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
