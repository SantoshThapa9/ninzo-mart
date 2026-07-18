import { NextResponse } from "next/server";
import connectDB from "@/lib/mongoose";
import User from "@/models/User";
import { hashPassword, normalizeEmail } from "@/lib/authUtils";

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, password } = body ?? {};

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 },
      );
    }

    const normalizedEmail = normalizeEmail(email);
    const displayName =
      String(name || "").trim() || normalizedEmail.split("@")[0] || "User";

    await connectDB();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      const message = existingUser.authProvider === "google"
        ? "An account with this email already exists. Please sign in with Google."
        : "User already exists";

      return NextResponse.json({ error: message }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const user = await User.create({
      name: displayName,
      email: normalizedEmail,
      password: hashedPassword,
      authProvider: "credentials",
    });

    return NextResponse.json(
      {
        message: "User registered successfully",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          authProvider: user.authProvider,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to register user" },
      { status: 500 },
    );
  }
}
