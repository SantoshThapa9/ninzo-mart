import { NextRequest } from "next/server";

type Audience = "customer" | "seller";

interface ContactBody {
  audience?: string;
  name?: string;
  email?: string;
  phone?: string;
  inquiryType?: string;
  subject?: string;
  message?: string;
  website?: string;
}

const inquiryTypes: Record<Audience, string[]> = {
  customer: [
    "Order status",
    "Product question",
    "Return or refund",
    "Payment issue",
    "Account help",
    "General enquiry",
  ],
  seller: [
    "Become a seller",
    "Store setup",
    "Product listing",
    "Orders and shipping",
    "Payments and payouts",
    "Account verification",
    "General enquiry",
  ],
};

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

export async function POST(request: NextRequest) {
  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return Response.json(
      { error: "Please submit a valid message." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "Please submit a valid message." },
      { status: 400 },
    );
  }

  if (text(body.website)) {
    return Response.json({ success: true });
  }

  const audience = text(body.audience);
  const name = text(body.name);
  const email = text(body.email);
  const phone = text(body.phone);
  const inquiryType = text(body.inquiryType);
  const subject = text(body.subject);
  const message = text(body.message);

  if (audience !== "customer" && audience !== "seller") {
    return Response.json(
      { error: "Choose whether you're contacting us as a customer or seller." },
      { status: 400 },
    );
  }
  if (!name || name.length > 100) {
    return Response.json(
      { error: "Enter your name (up to 100 characters)." },
      { status: 400 },
    );
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (phone.length > 30) {
    return Response.json(
      { error: "Phone number must be 30 characters or fewer." },
      { status: 400 },
    );
  }
  if (!inquiryTypes[audience].includes(inquiryType)) {
    return Response.json(
      { error: "Choose a valid enquiry topic." },
      { status: 400 },
    );
  }
  if (subject.length > 120) {
    return Response.json(
      { error: "Subject must be 120 characters or fewer." },
      { status: 400 },
    );
  }
  if (message.length < 10 || message.length > 3000) {
    return Response.json(
      { error: "Message must be between 10 and 3000 characters." },
      { status: 400 },
    );
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    console.error(
      "Contact form delivery is not configured: EmailJS environment variables are missing.",
    );
    return Response.json(
      { error: "Contact form is temporarily unavailable. Please email our support team." },
      { status: 503 },
    );
  }

  try {
    const emailResponse = await fetch(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          accessToken: privateKey,
          template_params: {
            from_name: name,
            reply_to: email,
            email,
            phone: phone || "Not provided",
            audience: audience === "seller" ? "Seller" : "Customer",
            inquiry_type: inquiryType,
            subject: subject || inquiryType,
            message,
          },
        }),
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!emailResponse.ok) {
      console.error(
        "EmailJS rejected contact form delivery with status:",
        emailResponse.status,
      );
      return Response.json(
        { error: "We couldn't send your message right now. Please try again shortly." },
        { status: 502 },
      );
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Contact form delivery failed:", error);
    return Response.json(
      { error: "We couldn't send your message right now. Please try again shortly." },
      { status: 502 },
    );
  }
}
