import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { nanoid } from "nanoid";

const productsFilePath = path.join(process.cwd(), "data", "products.json");

const ensureDataDirectory = () => {
  const dataDir = path.dirname(productsFilePath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const readProducts = () => {
  try {
    ensureDataDirectory();
    if (fs.existsSync(productsFilePath)) {
      const data = fs.readFileSync(productsFilePath, "utf8");
      return JSON.parse(data);
    }
  } catch {}
  return [];
};

const writeProducts = (products) => {
  try {
    ensureDataDirectory();
    fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2));
  } catch {}
};

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const pageParam = url.searchParams.get("page");
    const limitParam = url.searchParams.get("limit");

    const products = readProducts();

    if (!pageParam && !limitParam) {
      return NextResponse.json(products);
    }

    const page = parseInt(pageParam) || 1;
    const limit = parseInt(limitParam) || 6;

    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedProducts = products.slice(startIndex, endIndex);

    return NextResponse.json(paginatedProducts);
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

    const products = readProducts();

    const newProduct = {
      id: nanoid(),
      name,
      price: parseFloat(price),
      imageUrl,
      description: description || "",
      category: category || "Rings",
      collection: collection || "Casual",
      createdAt: new Date().toISOString(),
    };

    products.push(newProduct);
    writeProducts(products);

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
