import connectDB from "@/lib/mongoose";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await connectDB();
    const { email, password } = await req.json();
    const newUser = new User({ email, password });
    await newUser.save();
    return NextResponse.json(newUser, { status: 201 });
  } catch (e) {
    console.log(e);
  }
}
