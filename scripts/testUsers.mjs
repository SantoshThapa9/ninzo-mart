import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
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

const { default: connectDB } = await import("../src/lib/mongoose.js");
const { default: User } = await import("../src/models/User.js");
const mongoose = (await import("mongoose")).default;

await connectDB();
const users = await User.find().lean();
console.log("User count:", users.length);
users.forEach((u) => {
  console.log(JSON.stringify({
    _id: u._id?.toString(),
    id: u.id,
    email: u.email,
    name: u.name,
    authProvider: u.authProvider,
  }));
});
await mongoose.disconnect();
