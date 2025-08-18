// import connectDB from "@/lib/mongoose";
// import User from "@/models/User";
// import { NextResponse } from "next/server";
// import bcrypt from "bcrypt";

// export async function POST(req) {
//   try {
//     const body = await req.json();
//     const { name, email, password } = body;
//     if (!name || !email || !password) {
//       return NextResponse.json(
//         { error: "Name, Email and Password are required" },
//         { status: 400 }
//       );
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);
//     await connectDB();

//     const exists = await User.findOne({ email });
//     if (exists) {
//       return NextResponse.json(
//         { error: "User already exists" },
//         { status: 400 }
//       );
//     }

//     const user = await User.create({ name, email, password: hashedPassword });
//     // await newUser.save();
//     return NextResponse.json(user, {
//       message: "User registered successfully",
//       status: 201,
//     });
//   } catch (e) {
//     console.error("Registration error", e);
//     return NextResponse.json({ error: "Failed to register" }, { status: 400 });
//   }
// }
