import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { demoProducts } from "@/lib/demoProducts";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureDemoProductInDatabase } from "@/lib/demoCatalogDatabase";

const productFields =
  "id,name,price,new_price,image_url,image,images,category,series,collection,description,in_stock,rating,review_count";

async function getAuthenticatedUser() {
  const supabase = await createClient();
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error) throw error;
    return { supabase, user };
  } catch (error) {
    if (
      error?.name === "AuthSessionMissingError" ||
      error?.message?.includes("Auth session missing")
    ) {
      return { supabase, user: null };
    }
    throw error;
  }
}

export async function GET() {
  try {
    const { supabase, user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const readClient = createAdminClient();
    const { data, error } = await readClient
      .from("wishlist_items")
      .select(`id,product:products(${productFields})`)
      .eq("user_id", user.id);
    if (error) throw error;

    return NextResponse.json({
      wishlist: {
        items: (data || [])
            .filter((item) => item.product)
            .map(({ product }) => ({
              ...product,
              _id: product.id,
              id: product.id,
              newPrice: product.new_price,
              imageUrl:
                product.image_url || product.image || product.images?.[0] || "",
              inStock: true,
              isDemo: String(product.slug || "").startsWith("demo-"),
              rating: Number(product.rating || 0),
              reviewCount: Number(product.review_count || 0),
            })),
      },
    });
  } catch (error) {
    console.error("GET wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { productId } = await request.json();
    const demoProduct = demoProducts.find(
      (product) => product.id === productId || product._id === productId,
    );
    const isDatabaseProduct =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        productId || "",
      );
    if (!isDatabaseProduct && !demoProduct) {
      return NextResponse.json(
        { error: "A valid productId is required" },
        { status: 400 },
      );
    }

    const { supabase, user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    let databaseProductId = productId;
    if (!isDatabaseProduct) {
      databaseProductId = await ensureDemoProductInDatabase(demoProduct);
    }

    const { error } = await supabase
      .from("wishlist_items")
      .upsert(
        { user_id: user.id, product_id: databaseProductId },
        { onConflict: "user_id,product_id" },
      );
    if (error) throw error;

    return NextResponse.json({ message: "Product saved to wishlist" });
  } catch (error) {
    console.error("POST wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to update wishlist" },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const { supabase, user } = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    let query = supabase
      .from("wishlist_items")
      .delete()
      .eq("user_id", user.id);
    if (productId) {
      let databaseProductId = productId;
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId)) {
        const demoProduct = demoProducts.find(
          (product) => product.id === productId || product._id === productId,
        );
        if (demoProduct) {
          databaseProductId = await ensureDemoProductInDatabase(demoProduct);
        }
      }
      query = query.eq("product_id", databaseProductId);
    }
    const { error } = await query;
    if (error) throw error;

    return NextResponse.json({ message: "Wishlist updated" });
  } catch (error) {
    console.error("DELETE wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to update wishlist" },
      { status: 500 },
    );
  }
}
