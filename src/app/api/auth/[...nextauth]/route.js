// import NextAuth from "next-auth";
// import CredentialsProvider from "next-auth/providers/credentials";
// import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
// import connectDB from "@/lib/mongoose";
// import User from "@/models/User";
// import bcrypt from "bcrypt";
// import { authOptions } from "@/lib/auth";

// const handler = NextAuth({
//   adapter: MongoDBAdapter(connectDB()),
//   session: {
//     strategy: "jwt",
//   },
//   providers: [
//     CredentialsProvider({
//       name: "Credentials",
//       async authorize(credentials) {
//         const user = await User.findOne({ email: credentials.email });
//         if (!user) throw new Error("No user found");

//         const isValid = await bcrypt.compare(
//           credentials.password,
//           user.password
//         );
//         if (!isValid) throw new Error("Invalid password");

//         return {
//           id: user._id,
//           name: user.name,
//           email: user.email,
//         };
//       },
//     }),
//   ],
//   pages: {
//     signIn: "/login",
//     error: "/login",
//   },
//   secret: process.env.NEXTAUTH_SECRET,
// });

// export { handler as GET, handler as POST };
