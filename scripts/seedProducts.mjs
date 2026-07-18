import fs from "fs/promises";
import path from "path";
import url from "url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const dataPath = path.resolve(__dirname, "../src/data/products.json");

function stripComments(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\/\/\s?/, ""))
    .join("\n");
}

async function loadProducts() {
  const raw = await fs.readFile(dataPath, "utf8");
  const cleaned = stripComments(raw);
  try {
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) throw new Error("Parsed JSON is not an array");
    return parsed;
  } catch (err) {
    console.error("Failed to parse products.json:", err.message);
    throw err;
  }
}

async function main() {
  try {
    const products = await loadProducts();

    // Load .env.local if MONGODB_URI isn't set
    if (!process.env.MONGODB_URI) {
      try {
        const envText = await fs.readFile(
          path.resolve(__dirname, "../.env.local"),
          "utf8",
        );
        envText.split(/\r?\n/).forEach((line) => {
          const m = line.match(/^\s*([A-Z0-9_]+)=(.*)$/i);
          if (m) {
            const key = m[1];
            let val = m[2] || "";
            val = val.replace(/^\"|\"$/g, "").trim();
            if (!process.env[key]) process.env[key] = val;
          }
        });
      } catch (err) {
        // ignore if no env file
      }
    }

    // Dynamic import of app modules
    const connectPath = path.resolve(__dirname, "../src/lib/mongoose.js");
    const productModelPath = path.resolve(
      __dirname,
      "../src/models/Product.js",
    );

    const { default: connectDB } = await import(
      url.pathToFileURL(connectPath).href
    );
    const { default: Product } = await import(
      url.pathToFileURL(productModelPath).href
    );

    await connectDB();

    const existing = await Product.find({}, "name").lean();
    const existingNames = new Set(existing.map((p) => p.name));

    const normalized = products.map((p) => ({
      ...p,
      collection: p.collection || p.collectionName || "Classic",
      slug:
        p.slug ||
        (p.name || "")
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      imageUrl: p.imageUrl || "",
      description: p.description || "",
      category: p.category || "All",
      series: p.series || p.collection || "Classic",
    }));

    const toInsert = normalized.filter((p) => !existingNames.has(p.name));

    if (toInsert.length === 0) {
      console.log("No new products to insert.");
      process.exit(0);
    }

    const res = await Product.insertMany(toInsert);
    console.log(`Inserted ${res.length} products.`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

main();
