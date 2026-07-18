import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  const envPath = path.resolve(__dirname, "../.env.local");
  const envText = fs.readFileSync(envPath, "utf8");
  envText.split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)=(.*)$/i);
    if (m) {
      let val = m[2] || "";
      val = val.replace(/^"|"$/g, "").trim();
      if (!process.env[m[1]]) process.env[m[1]] = val;
    }
  });
}

loadEnv();

const uri = process.env.MONGODB_URI || "";
const masked = uri.replace(/:([^:@/]+)@/, ":****@");
console.log("URI format:", masked ? masked.split("@")[0] + "@..." : "MISSING");
console.log("Uses SRV:", uri.startsWith("mongodb+srv://"));

const { default: connectDB } = await import("../src/lib/mongoose.js");
const { default: Product } = await import("../src/models/Product.js");
const mongoose = (await import("mongoose")).default;

try {
  await connectDB();
  const count = await Product.countDocuments();
  const sample = await Product.findOne().lean();
  console.log("Connected OK");
  console.log("Database:", mongoose.connection.db.databaseName);
  console.log("Collection:", Product.collection.name);
  console.log("Product count:", count);
  console.log("Sample:", sample?.name, sample?.category, sample?.series);
  await mongoose.disconnect();
  process.exit(0);
} catch (e) {
  console.error("FAILED:", e.message);
  process.exit(1);
}
