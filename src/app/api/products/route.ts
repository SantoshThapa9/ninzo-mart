//products api for fetching and adding products
import connectDB from "@/lib/mongoose";
import Product from "@/models/Product";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    //connecting db
    await connectDB();
    //getting all params if available
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 12);
    const skip = (page - 1) * limit;
    const sort = searchParams.get("sort");
    const category = searchParams.get("category");
    const seriesParam = searchParams.get("series");
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || Infinity);
    const search = searchParams.get("search")?.toLowerCase() || "";

    //setting query
    let query: any = {};

    //for category like rings, necklace etc
    if (category && category !== "All") {
      query.category = category;
    }

    //for series like classic, casual etc
    //only "All" or else not "All"
    const seriesArray = seriesParam?.split(",").filter(Boolean);
    if (
      seriesArray &&
      seriesArray.length > 0 &&
      !(seriesArray.length === 1 && seriesArray[0] === "All")
    ) {
      query.series = { $in: seriesArray };
    }

    // price range filter
    if (minPrice || maxPrice !== Infinity) {
      query.price = { $gte: minPrice, $lte: maxPrice };
    }

    //search term query
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { series: { $regex: search, $options: "i" } },
      ];
    }

    //for sorting
    let sortOption: any = null;
    if (sort === "lowToHigh") {
      sortOption = { newPrice: 1, price: 1 };
    } else if (sort === "highToLow") {
      sortOption = { newPrice: -1, price: -1 };
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 };
    } else if (sort === "highestRating") {
      sortOption = { rating: -1 };
    }

    //setting products
    let productQuery = Product.find(query).skip(skip).limit(limit).lean();
    if (sortOption) {
      productQuery = productQuery.sort(sortOption);
    }

    const products = await productQuery;

    //counting
    const total = await Product.countDocuments(query);
    let hasMore = page * limit < total;

    return NextResponse.json({ products, total, hasMore });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch products", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, price, imageUrl, description, category, series } = body;

    if (!name || !price) {
      return NextResponse.json(
        { error: "Name and Price are required" },
        { status: 400 }
      );
    }
    await connectDB();

    const existingProduct = await Product.findOne({ name });
    if (existingProduct) {
      return NextResponse.json(
        { error: "Product with same name already exists" },
        { status: 409 }
      );
    }
    const newProduct = await Product.create({
      name,
      price: parseFloat(price),
      imageUrl: imageUrl || "",
      description: description || "",
      category: category || "All",
      series: series || "All",
    });

    await Product.insertOne(newProduct);

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
