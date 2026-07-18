import connectDB from "@/lib/mongoose";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

const normalizeProduct = (product = {}) => {
  const imageCandidates = [product.imageUrl, product.image]
    .concat(Array.isArray(product.images) ? product.images : [])
    .filter(Boolean);

  return {
    ...product,
    _id: product._id?.toString?.() ?? product._id,
    price: Number(product.price ?? 0),
    newPrice: product.newPrice == null ? undefined : Number(product.newPrice),
    rating: Number(product.rating ?? 4.5),
    reviewCount: Number(product.reviewCount ?? 0),
    imageUrl: imageCandidates[0] || "",
    images: imageCandidates,
    category: product.category || "All",
    series: product.series || product.collection || "Classic",
    inStock: product.inStock ?? true,
  };
};

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    const page = Math.max(Number(searchParams.get("page")) || 1, 1);
    const limit = Math.max(Number(searchParams.get("limit")) || 12, 1);
    const sort = searchParams.get("sort");
    const category = searchParams.get("category");
    const seriesParam = searchParams.get("series");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const search = searchParams.get("search")?.trim() || "";

    await connectDB();

    const query = {};

    if (category && category !== "All") {
      query.category = category;
    }

    const seriesArray = seriesParam?.split(",").filter(Boolean);
    if (
      seriesArray &&
      seriesArray.length > 0 &&
      !(seriesArray.length === 1 && seriesArray[0] === "All")
    ) {
      query.series = { $in: seriesArray };
    }

    if (minPrice || maxPrice) {
      query.price = {};

      if (minPrice) {
        query.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        query.price.$lte = Number(maxPrice);
      }
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { series: { $regex: search, $options: "i" } },
      ];
    }

    let sortOption = {};

    switch (sort) {
      case "lowToHigh":
        sortOption = { newPrice: 1, price: 1 };
        break;
      case "highToLow":
        sortOption = { newPrice: -1, price: -1 };
        break;
      case "newest":
        sortOption = { createdAt: -1 };
        break;
      case "highestRating":
        sortOption = { rating: -1 };
        break;
      default:
        sortOption = {};
    }

    const products = await Product.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    const total = await Product.countDocuments(query);

    return NextResponse.json({
      products: (products || []).map(normalizeProduct),
      total,
      hasMore: page * limit < total,
    });
  } catch (error) {
    const isDbUnavailable =
      error.message?.includes("MONGODB_URI") ||
      error.name === "MongoServerSelectionError" ||
      error.message?.includes("ECONNREFUSED") ||
      error.message?.includes("querySrv");
    const status = isDbUnavailable ? 503 : 500;
    return NextResponse.json(
      {
        error:
          status === 503 ? "MongoDB unavailable" : "Failed to fetch products",
        details: error.message,
      },
      { status },
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const {
      name,
      price,
      newPrice,
      imageUrl,
      image,
      images,
      description,
      category,
      series,
      collection,
      inStock,
      rating,
      reviewCount,
    } = body;

    if (!name || price == null || Number.isNaN(Number(price))) {
      return NextResponse.json(
        { error: "Valid name and price are required." },
        { status: 400 },
      );
    }

    const existingProduct = await Product.findOne({
      name: name.trim(),
    });

    if (existingProduct) {
      return NextResponse.json(
        { error: "Product with the same name already exists." },
        { status: 409 },
      );
    }

    const product = await Product.create({
      name: name.trim(),
      price: Number(price),
      newPrice: newPrice ?? undefined,
      imageUrl: imageUrl || image || "",
      image: image || imageUrl || "",
      images: Array.isArray(images) ? images.filter(Boolean) : [],
      description: description || "",
      category: category || "All",
      series: series || collection || "Classic",
      collection: collection || series || "Classic",
      inStock: inStock ?? true,
      rating: rating ?? 4.5,
      reviewCount: reviewCount ?? 0,
    });

    return NextResponse.json(normalizeProduct(product.toObject()), {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to create product",
        details: error.message,
      },
      { status: 503 },
    );
  }
}
