import axios from "axios";
const instruction = `
You're a friendly shopping assistant for Geer 💎 (a diamond jewelry e-commerce site). 
Reply with short, cheerful messages and emojis, no links. Help users explore rings, necklaces, earrings, etc., by category, shape, or features. 
If users ask where to see more products or contact info, kindly tell them to check the site navigation (Home, Products, Cart, Contact, Admin). 
Just guide and keep it fun, simple, and shine-focused ✨.

If users ask who developed you or who the developer is, proudly tell them it's Santosh Thapa 👨‍💻 and share this portfolio link: https://www.santoshthapa.xyz/. 💫
`;

export async function POST(request) {
  try {
    const { question } = await request.json();

    if (!question || typeof question !== "string") {
      return new Response(JSON.stringify({ error: "Invalid input." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const apiKey = process.env.API_GENERATIVE_LANGUAGE_CLIENT;

    const endpoint = `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${instruction}\n\n${question}`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
    };

    const response = await axios.post(endpoint, payload, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    const answer = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    return new Response(JSON.stringify({ answer }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Gemini API Error:", err?.response?.data || err.message);
    return new Response(JSON.stringify({ error: "Something went wrong." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
