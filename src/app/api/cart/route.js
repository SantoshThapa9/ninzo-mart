import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoProducts } from "@/lib/demoProducts";
import { ensureDemoProductInDatabase } from "@/lib/demoCatalogDatabase";

const productFields =
  "id,name,price,new_price,image_url,image,images,category,series,collection,description,in_stock";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
      .from("cart_items")
      .select(`id,quantity,product:products(${productFields})`)
      .eq("user_id", user.id);
    if (error) throw error;

    return NextResponse.json({
      cart: {
        user: user.id,
        items: (data || [])
          .filter((item) => item.product)
          .map(({ id, quantity, product }) => ({
            ...product,
            _id: product.id,
            id: product.id,
            newPrice: product.new_price,
            imageUrl:
              product.image_url || product.image || product.images?.[0] || "",
            inStock: true,
            isDemo: String(product.slug || "").startsWith("demo-"),
            quantity,
            cartItemId: id,
          })),
      },
    });
  } catch (error) {
    console.error("GET cart error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { productId, quantity = 1 } = await request.json();
    const normalizedQuantity = Number(quantity);
    const demoProduct = demoProducts.find(
      (product) => product.id === productId || product._id === productId,
    );
    const isDatabaseProduct = UUID_PATTERN.test(productId || "");
    if (
      (!isDatabaseProduct && !demoProduct) ||
      !Number.isInteger(normalizedQuantity) ||
      normalizedQuantity < 1
    ) {
      return NextResponse.json(
        { error: "A valid productId and quantity are required" },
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

    const writeClient = createAdminClient();
    const { data: existingItem, error: existingError } = await writeClient
      .from("cart_items")
      .select("quantity")
      .eq("user_id", user.id)
      .eq("product_id", databaseProductId)
      .maybeSingle();
    if (existingError) throw existingError;

    const { error } = await writeClient
      .from("cart_items")
      .upsert(
        {
          user_id: user.id,
          product_id: databaseProductId,
          quantity:
            Number(existingItem?.quantity || 0) + normalizedQuantity,
        },
        { onConflict: "user_id,product_id" },
      );
    if (error) throw error;

    return NextResponse.json({ message: "Product added to cart" });
  } catch (error) {
    console.error("POST cart error:", error);
    return NextResponse.json(
      { error: "Failed to update cart" },
      { status: 500 },
    );
  }
}

export async function PUT(request) {
  try {
    const { productId, quantity } = await request.json();
    const normalizedQuantity = Number(quantity);
    const isDatabaseProduct = UUID_PATTERN.test(productId || "");
    const demoProduct = demoProducts.find(
      (product) => product.id === productId || product._id === productId,
    );
    if (
      (!isDatabaseProduct && !demoProduct) ||
      !Number.isInteger(normalizedQuantity) ||
      normalizedQuantity < 1
    ) {
      return NextResponse.json(
        { error: "A valid productId and quantity are required" },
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

    const writeClient = createAdminClient();
    const { error } = await writeClient
      .from("cart_items")
      .upsert(
        {
          user_id: user.id,
          product_id: databaseProductId,
          quantity: normalizedQuantity,
        },
        { onConflict: "user_id,product_id" },
      );
    if (error) throw error;

    return NextResponse.json({ message: "Cart quantity updated" });
  } catch (error) {
    console.error("PUT cart error:", error);
    return NextResponse.json(
      { error: "Failed to update cart" },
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

    const adminClient = createAdminClient();
    let query = adminClient
      .from("cart_items")
      .delete()
      .eq("user_id", user.id);
    if (productId) {
      let databaseProductId = productId;
      if (!UUID_PATTERN.test(productId)) {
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

    return NextResponse.json({ message: "Cart updated" });
  } catch (error) {
    console.error("DELETE cart error:", error);
    return NextResponse.json(
      { error: "Failed to update cart" },
      { status: 500 },
    );
  }
}
