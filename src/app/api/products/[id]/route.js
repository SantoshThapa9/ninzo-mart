import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongoClient";
import { ObjectId } from "mongodb";

function validateObjectId(id) {
  const strId = String(id);
  if (!ObjectId.isValid(strId)) {
    return null;
  }
  return new ObjectId(strId);
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "No ID provided" }, { status: 400 });
    }
    const objectId = validateObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("Geer");
    const productsCollection = db.collection("Products");

    const product = await productsCollection.findOne({ _id: objectId });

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

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "No ID provided" }, { status: 400 });
    }
    const objectId = validateObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("Geer");
    const productsCollection = db.collection("Products");

    const deleteResult = await productsCollection.deleteOne({ _id: objectId });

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
