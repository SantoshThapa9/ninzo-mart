import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import {
  normalizeProduct,
  productCategoryFilters,
  productColumns,
} from "@/lib/products";
import { isAllowedProductImageUrl } from "@/lib/productImages";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(Number(searchParams.get("page")) || 1, 1);
    const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 12, 1), 100);
    const sort = searchParams.get("sort");
    const category = searchParams.get("category");
    const series = searchParams.get("series");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const maxPriceExclusive = searchParams.get("maxPriceExclusive");
    const minRating = searchParams.get("minRating");
    const search = searchParams.get("search")?.trim() || "";
    const sellerId = searchParams.get("sellerId");

    const supabase = await createClient();
    let query = supabase
      .from("products")
      .select(productColumns, { count: "exact" });

    if (category && category !== "All") {
      const categoryValues = Object.prototype.hasOwnProperty.call(
        productCategoryFilters,
        category,
      )
        ? productCategoryFilters[category]
        : null;
      query = categoryValues
        ? query.in("category", categoryValues)
        : query.eq("category", category);
    }
    if (sellerId) {
      query = query
        .eq("seller_id", sellerId)
        .not("slug", "like", "demo-%");
    }

    const seriesValues = series?.split(",").filter(Boolean);
    if (
      seriesValues?.length &&
      !(seriesValues.length === 1 && seriesValues[0] === "All")
    ) {
      query = query.in("series", seriesValues);
    }

    if (minPrice && Number.isFinite(Number(minPrice))) {
      query = query.gte("price", Number(minPrice));
    }
    if (maxPrice && Number.isFinite(Number(maxPrice))) {
      query = query.lte("price", Number(maxPrice));
    }
    if (
      maxPriceExclusive &&
      Number.isFinite(Number(maxPriceExclusive))
    ) {
      query = query.lt("price", Number(maxPriceExclusive));
    }
    if (
      minRating &&
      Number.isFinite(Number(minRating)) &&
      Number(minRating) >= 0 &&
      Number(minRating) <= 5
    ) {
      query = query.gte("rating", Number(minRating));
    }

    if (search) {
      const escapedSearch = search
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/([(),])/g, "\\$1");
      query = query.or(
        `name.ilike.%${escapedSearch}%,description.ilike.%${escapedSearch}%,category.ilike.%${escapedSearch}%,series.ilike.%${escapedSearch}%`,
      );
    }

    switch (sort) {
      case "lowToHigh":
        query = query
          .order("new_price", { ascending: true })
          .order("price", { ascending: true });
        break;
      case "highToLow":
        query = query
          .order("new_price", { ascending: false })
          .order("price", { ascending: false });
        break;
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "highestRating":
        query = query.order("rating", { ascending: false });
        break;
      default:
        query = query.order("name", { ascending: true });
    }

    const from = (page - 1) * limit;
    const { data, error, count } = await query.range(from, from + limit - 1);
    if (error) throw error;

    return NextResponse.json({
      products: (data || []).map(normalizeProduct),
      total: count || 0,
      hasMore: page * limit < (count || 0),
    });
  } catch (error) {
    console.error("GET products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    const body = await request.json();
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_type")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;

    let sellerId;
    if (profile.account_type === "seller") {
      sellerId = user.id;
    } else if (profile.account_type === "admin" && body?.sellerId) {
      const { data: seller, error: sellerError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", body.sellerId)
        .eq("account_type", "seller")
        .maybeSingle();
      if (sellerError) throw sellerError;
      if (!seller) {
        return NextResponse.json({ error: "A valid seller is required" }, { status: 400 });
      }
      sellerId = seller.id;
    } else {
      return NextResponse.json({ error: "Seller account required" }, { status: 403 });
    }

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
      stockQuantity,
    } = body || {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return NextResponse.json(
        { error: "Valid name and price are required." },
        { status: 400 },
      );
    }
    if (
      newPrice == null ||
      newPrice === "" ||
      !Number.isFinite(Number(newPrice)) ||
      Number(newPrice) < 0 ||
      Number(newPrice) > Number(price)
    ) {
      return NextResponse.json(
        { error: "Selling price is required and cannot exceed MRP." },
        { status: 400 },
      );
    }

    const normalizedName = name.trim();
    const slugBase =
      normalizedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "product";
    const imageList = Array.isArray(images)
      ? images
          .filter((value) => typeof value === "string" && value.trim())
          .map((value) => value.trim())
      : [];
    const imageCandidates = [imageUrl, image, ...imageList]
      .filter((value) => typeof value === "string")
      .map((value) => value.trim())
      .filter(Boolean);
    const primaryImage = imageCandidates[0] || "";
    const productImages = [...new Set(imageCandidates)].slice(0, 8);
    if (imageList.length > 8) {
      return NextResponse.json(
        { error: "You can add up to eight image links per listing." },
        { status: 400 },
      );
    }
    if (
      !productImages.length ||
      productImages.some((value) => !isAllowedProductImageUrl(value))
    ) {
      return NextResponse.json(
        { error: "Add at least one valid HTTPS image link or uploaded image." },
        { status: 400 },
      );
    }
    const normalizedStockQuantity = Number(stockQuantity);
    if (
      stockQuantity == null ||
      stockQuantity === "" ||
      !Number.isInteger(normalizedStockQuantity) ||
      normalizedStockQuantity < 0
    ) {
      return NextResponse.json(
        { error: "Stock quantity must be a whole number of zero or more." },
        { status: 400 },
      );
    }
    const productData = {
      seller_id: sellerId,
      name: normalizedName,
      slug: `${slugBase}-${sellerId.slice(0, 8)}-${randomUUID().slice(0, 8)}`,
      price: Number(price),
      new_price: newPrice == null || newPrice === "" ? null : Number(newPrice),
      image_url: primaryImage,
      image: primaryImage,
      images: productImages,
      description: description || "",
      category: category || "All",
      series: series || collection || "Classic",
      collection: collection || series || "Classic",
      stock_quantity: normalizedStockQuantity,
      in_stock: normalizedStockQuantity > 0,
    };

    if (
      (productData.new_price !== null &&
        (!Number.isFinite(productData.new_price) || productData.new_price < 0))
    ) {
      return NextResponse.json({ error: "Invalid product details." }, { status: 400 });
    }

    let insertQuery = supabase
      .from("products")
      .insert(productData)
      .select(productColumns)
      .single();
    let { data, error } = await insertQuery;
    if (
      error?.code === "PGRST204" &&
      String(error.message || "").includes("stock_quantity")
    ) {
      const fallbackProductData = { ...productData };
      delete fallbackProductData.stock_quantity;
      insertQuery = supabase
        .from("products")
        .insert(fallbackProductData)
        .select(productColumns)
        .single();
      ({ data, error } = await insertQuery);
    }
    if (error) throw error;

    return NextResponse.json(normalizeProduct(data), { status: 201 });
  } catch (error) {
    console.error("POST product error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 },
    );
  }
}
