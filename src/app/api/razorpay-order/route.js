import Razorpay from "razorpay";
import { NextResponse } from "next/server";
import { calculateCheckoutTotal, CheckoutInputError } from "@/lib/checkout";
import { createClient } from "@/lib/supabase/server";

const TEST_PAYMENT_PAISE = 100;

export async function POST(request) {
  try {
    const body = await request.json();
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
    if (!["user", "seller"].includes(profile.account_type)) {
      return NextResponse.json({ error: "Shopper account required" }, { status: 403 });
    }

    let checkout;
    try {
      checkout = await calculateCheckoutTotal(supabase, body?.items);
    } catch (error) {
      if (error instanceof CheckoutInputError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      throw error;
    }

    const amount = TEST_PAYMENT_PAISE;
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "The order total is invalid" },
        { status: 400 },
      );
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const proofSecret = process.env.ORDER_PROOF_SECRET;
    if (!keyId || !keySecret || !proofSecret) {
      return NextResponse.json(
        { error: "Payment credentials are not configured" },
        { status: 503 },
      );
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `ninzo_test_${Date.now()}`,
      notes: {
        user_id: user.id,
        project_test: "true",
        order_label: "Testing - Fake Order Processing",
      },
    });

    return NextResponse.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      total: checkout.total,
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error);
    return NextResponse.json(
      { error: "Failed to create payment order" },
      { status: 500 },
    );
  }
}
