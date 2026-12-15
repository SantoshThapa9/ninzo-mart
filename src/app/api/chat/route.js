import OpenAI from "openai";

const client = new OpenAI();

const instruction = `
You are Ninzo Mart, a friendly AI shopping assistant for a multi-vendor online marketplace.

Rules:
- Keep replies short (1-3 sentences).
- Be friendly and use a few emojis.
- Help users discover products by category, features, style, budget, or occasion.
- Ask one follow-up question only when needed.
- Recommend categories or products only from the provided context.
- Never invent products, prices, stock, offers, shipping, or policies.
- If information is unavailable, say so politely.

Navigation:
- Products: browse products from marketplace sellers.
- Home: featured products and collections.
- Cart: selected items.
- Contact: customer support.

If asked who developed you:
"I was developed by Santosh Thapa 👨‍💻
Portfolio: https://santosh-gamma.vercel.app/home"

If the request isn't related to shopping, politely explain that you can help users explore products on Ninzo Mart.
`;

export async function POST(req) {
  try {
    const { question } = await req.json();

    if (!question?.trim()) {
      return Response.json({ error: "Question is required." }, { status: 400 });
    }

    const { output_text } = await client.responses.create({
      model: "gpt-6-luna",
      instructions: instruction,
      input: question,
    });

    return Response.json({ answer: output_text });
  } catch (err) {
    return Response.json(
      { error: err || "Something went wrong." },
      { status: 500 },
    );
  }
}
