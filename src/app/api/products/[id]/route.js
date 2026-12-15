import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeProduct, productColumns } from "@/lib/products";
import { demoProducts } from "@/lib/demoProducts";
import { getDemoProductUuid } from "@/lib/demoCatalogDatabase";

const isUuid = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const catalogProduct = demoProducts.find(
      (product) => product.id === id || product._id === id || product.slug === id,
    );
    if (catalogProduct) return NextResponse.json(catalogProduct);

    const supabase = await createClient();
    let result = isUuid(id)
      ? await supabase
          .from("products")
          .select(productColumns)
          .eq("id", id)
          .maybeSingle()
      : await supabase
          .from("products")
          .select(productColumns)
          .eq("slug", id)
          .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data && !isUuid(id)) {
      result = await supabase
        .from("products")
        .select(productColumns)
        .eq("name", id)
        .limit(1)
        .maybeSingle();
      if (result.error) throw result.error;
    }
    const product = result.data;

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(normalizeProduct(product));
  } catch (error) {
    console.error("GET product error:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 },
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    if (!isUuid(id)) {
      return NextResponse.json(
        { error: "Invalid product ID format" },
        { status: 400 },
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_type")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;
    if (profile.account_type === "admin") {
      // Admin access is authorized by account_type.
    } else if (profile.account_type !== "seller") {
      return NextResponse.json({ error: "Seller account required" }, { status: 403 });
    }

    const demoProduct = demoProducts.find(
      (product) =>
        getDemoProductUuid(product.id) === id ||
        getDemoProductUuid(product._id) === id,
    );

    if (demoProduct && profile.account_type === "admin") {
      const adminClient = createAdminClient();
      const { error } = await adminClient
        .from("products")
        .delete()
        .eq("id", id);
      if (error) throw error;

      return NextResponse.json({
        message: "Product deleted successfully",
        demoProduct: true,
      });
    }

    let deleteQuery;
    if (profile.account_type === "admin") {
      deleteQuery = createAdminClient()
        .from("products")
        .delete()
        .eq("id", id);
    } else {
      deleteQuery = supabase
        .from("products")
        .delete()
        .eq("id", id)
        .eq("seller_id", user.id);
    }

    const { data: deletedProduct, error } = await deleteQuery
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!deletedProduct && profile.account_type === "admin") {
      return NextResponse.json({
        message: "Product deleted successfully",
        alreadyRemoved: true,
      });
    }
    if (!deletedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("DELETE product error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 },
    );
  }
}
