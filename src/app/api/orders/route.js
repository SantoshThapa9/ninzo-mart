import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { calculateCheckoutTotal, CheckoutInputError } from "@/lib/checkout";
import { createClient } from "@/lib/supabase/server";
import { ensureOrderProofSecret } from "@/lib/supabase/admin";

const orderSelect =
  "id,status,total,currency,payment_id,payment_method,contact_info,tracking,created_at,items:order_items(id,product_id,name,price,quantity,image_url)";
const TEST_PAYMENT_PAISE = 100;

export async function GET() {
  try {
    const supabase = await createClient();
    let user;
    try {
      const result = await supabase.auth.getUser();
      user = result.data?.user;
      if (result.error) throw result.error;
    } catch (error) {
      if (
        error?.name === "AuthSessionMissingError" ||
        error?.message?.includes("Auth session missing")
      ) {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 },
        );
      }
      throw error;
    }
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("orders")
      .select("id,status,total,payment_id,tracking,created_at,contact_info,items:order_items(id)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) throw error;

    return NextResponse.json({
      orders: (data || []).map((order) => ({
        id: order.id,
        status: order.status,
        total: Number(order.total),
        paymentId: order.payment_id,
        tracking: order.tracking,
        createdAt: order.created_at,
        itemCount:
          order.items?.length ||
          order.contact_info?.testingItems?.length ||
          0,
      })),
    });
  } catch (error) {
    console.error("GET orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      items,
      contactInfo,
      paymentId,
      razorpayOrderId,
      razorpaySignature,
    } = body || {};
    if (
      typeof paymentId !== "string" ||
      !paymentId ||
      typeof razorpayOrderId !== "string" ||
      !razorpayOrderId ||
      typeof razorpaySignature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpaySignature)
    ) {
      return NextResponse.json(
        { error: "Valid Razorpay payment details are required" },
        { status: 400 },
      );
    }

    const supabase = await createClient();
    let user;
    try {
      const result = await supabase.auth.getUser();
      user = result.data?.user;
      if (result.error) throw result.error;
    } catch (error) {
      if (
        error?.name === "AuthSessionMissingError" ||
        error?.message?.includes("Auth session missing")
      ) {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 },
        );
      }
      throw error;
    }
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    let checkout;
    try {
      checkout = await calculateCheckoutTotal(supabase, items);
    } catch (error) {
      if (error instanceof CheckoutInputError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      throw error;
    }

    const {
      data: profile,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select("account_type")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;
    if (!["user", "seller"].includes(profile.account_type)) {
      return NextResponse.json({ error: "Shopper account required" }, { status: 403 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const proofSecret = process.env.ORDER_PROOF_SECRET;
    if (!secret || !keyId || !proofSecret) {
      return NextResponse.json(
        { error: "Payment credentials are not configured" },
        { status: 503 },
      );
    }
    await ensureOrderProofSecret();
    const expectedSignature = createHmac("sha256", secret)
      .update(`${razorpayOrderId}|${paymentId}`)
      .digest();
    const receivedSignature = Buffer.from(razorpaySignature, "hex");
    if (
      receivedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(receivedSignature, expectedSignature)
    ) {
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 401 },
      );
    }

    const amountInPaise = TEST_PAYMENT_PAISE;
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: secret,
    });
    const razorpayOrder = await razorpay.orders.fetch(razorpayOrderId);
    if (
      razorpayOrder.amount !== amountInPaise ||
      razorpayOrder.currency !== "INR" ||
      razorpayOrder.notes?.user_id !== user.id
    ) {
      return NextResponse.json(
        { error: "Payment order does not belong to this account" },
        { status: 400 },
      );
    }
    const payment = await razorpay.payments.fetch(paymentId);
    if (
      payment.order_id !== razorpayOrderId ||
      payment.amount !== amountInPaise ||
      payment.currency !== "INR"
    ) {
      return NextResponse.json(
        { error: "Payment does not match this order" },
        { status: 400 },
      );
    }
    if (payment.status !== "captured") {
      return NextResponse.json(
        { error: "Payment has not been captured" },
        { status: 400 },
      );
    }

    const serverProof = createHmac("sha256", proofSecret)
      .update(`${user.id}|${paymentId}|${checkout.totalPaise}`)
      .digest("hex");

    const hasDemoItems = checkout.items.some((item) => item.isDemo);
    let orderId;
    let error;

    if (hasDemoItems) {
      const testingContactInfo =
        contactInfo && typeof contactInfo === "object"
          ? contactInfo
          : {};
      const { data: directOrder, error: directError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          total: checkout.total,
          currency: "INR",
          status: "processing",
          payment_id: paymentId,
          payment_method: "online",
          tracking:
            "Project test order - fake processing; expected delivery in 3 days",
          contact_info: {
            ...testingContactInfo,
            testingOrder: true,
            expectedDeliveryText:
              "This is a project test order. Fake processing and delivery is scheduled in 3 days.",
            testingItems: checkout.items.map((item) => ({
              productId: item.productId,
              name: item.name || "Project test product",
              price: item.price || 0,
              quantity: item.quantity,
              imageUrl: item.imageUrl || "",
              isDemo: Boolean(item.isDemo),
            })),
          },
        })
        .select("id")
        .single();
      orderId = directOrder?.id;
      error = directError;

      if (!error) {
        await supabase
          .from("cart_items")
          .delete()
          .eq("user_id", user.id);
      }
    } else {
      const rpcResult = await supabase.rpc("place_order", {
        p_items: checkout.items,
        p_contact_info:
          contactInfo && typeof contactInfo === "object" ? contactInfo : {},
        p_expected_total: checkout.total,
        p_server_proof: serverProof,
        p_payment_id: paymentId,
        p_payment_method: "online",
      });
      orderId = rpcResult.data;
      error = rpcResult.error;
    }
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "This payment has already been used for an order" },
          { status: 409 },
        );
      }
      if (error.message.includes("prices changed")) {
        return NextResponse.json(
          { error: "Product prices changed. Please contact support about your payment." },
          { status: 409 },
        );
      }
      if (error.message.includes("Invalid payment proof")) {
        return NextResponse.json(
          { error: "Order verification is not configured correctly" },
          { status: 503 },
        );
      }
      throw error;
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select(orderSelect)
      .eq("id", orderId)
      .single();
    if (orderError) throw orderError;

    return NextResponse.json(
      {
        message: "Order created successfully",
        order: {
          id: order.id,
          status: order.status,
          total: Number(order.total),
          paymentId: order.payment_id,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST order error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 },
    );
  }
}
