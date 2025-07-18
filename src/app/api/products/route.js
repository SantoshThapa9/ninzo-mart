import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongoClient";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const pageParam = url.searchParams.get("page");
    const limitParam = url.searchParams.get("limit");

    const client = await clientPromise;
    const db = client.db("Geer");
    const collection = db.collection("Products");
    let products;

    if (pageParam && limitParam) {
      const page = parseInt(pageParam);
      const limit = parseInt(limitParam);

      products = await collection
        .find({})
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray();
    } else {
      products = await collection.find({}).toArray();
    }

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, price, imageUrl, description, category, collection } = body;

    if (!name || !price || !description) {
      return NextResponse.json(
        { error: "Name, price, and description are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("Geer");
    const productsCollection = db.collection("Products");
    const existingProduct = await productsCollection.findOne({ name });
    if (existingProduct) {
      return NextResponse.json(
        { error: "Product with same name already exists" },
        { status: 409 } 
      );
    }
    const newProduct = {
      name,
      price: parseFloat(price),
      imageUrl: imageUrl || "",
      description: description || "",
      category: category || "Rings",
      collection: collection || "Casual",
      createdAt: new Date().toISOString(),
    };

    await productsCollection.insertOne(newProduct);

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
