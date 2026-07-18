import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import User from "@/models/User";
import connectDB from "@/lib/mongoose";
import { comparePassword, hashPassword, normalizeEmail } from "@/lib/authUtils";
import { getFallbackUser, upsertFallbackUser } from "@/lib/authFallback";

const ADMIN_PASS = process.env.ADMIN_PASS;

async function ensureUser({
  email,
  name,
  image = "",
  authProvider,
  password = null,
  isAdmin,
}) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    return null;
  }

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    const updates = {};
    if (!existingUser.name && name) updates.name = name;
    if (!existingUser.image && image) updates.image = image;
    if (existingUser.authProvider !== authProvider)
      updates.authProvider = authProvider;
    if (typeof isAdmin === "boolean" && existingUser.isAdmin !== isAdmin) {
      updates.isAdmin = isAdmin;
    }
    if (authProvider === "credentials" && password && !existingUser.password) {
      updates.password = await hashPassword(password);
    }

    if (Object.keys(updates).length) {
      await User.updateOne({ _id: existingUser._id }, { $set: updates });
    }

    return existingUser;
  }

  return User.create({
    name: name || normalizedEmail.split("@")[0] || "User",
    email: normalizedEmail,
    password: password ? await hashPassword(password) : null,
    image,
    authProvider,
    isAdmin: Boolean(isAdmin),
  });
}

export const authOptions = {
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const normalizedEmail = normalizeEmail(credentials.email);
        const isAdminLogin =
          Boolean(ADMIN_PASS) &&
          String(credentials.password) === String(ADMIN_PASS);

        try {
          await connectDB();
        } catch (_dbError) {
          const fallbackUser = getFallbackUser(normalizedEmail);
          if (!fallbackUser) {
            throw new Error(
              "Database is unavailable. Please try again shortly.",
            );
          }

          if (
            fallbackUser.authProvider !== "credentials" ||
            !fallbackUser.password
          ) {
            throw new Error(
              "This account uses Google sign-in. Please continue with Google.",
            );
          }

          const isValid = await comparePassword(
            credentials.password,
            fallbackUser.password,
          );
          if (!isValid && !isAdminLogin) {
            throw new Error("Invalid password");
          }

          return {
            id: String(fallbackUser.id),
            name: fallbackUser.name,
            email: fallbackUser.email,
            image: fallbackUser.image || "",
            authProvider: fallbackUser.authProvider,
            isAdmin: isAdminLogin,
          };
        }

        let user = await User.findOne({ email: normalizedEmail }).lean();

        if (!user) {
          const createdUser = await ensureUser({
            email: normalizedEmail,
            name: normalizedEmail.split("@")[0] || "User",
            authProvider: "credentials",
            password: credentials.password,
            isAdmin: isAdminLogin ? true : undefined,
          });
          user = createdUser;
        }

        if (user.authProvider !== "credentials" && !isAdminLogin) {
          throw new Error(
            "This account uses Google sign-in. Please continue with Google.",
          );
        }

        if (!user.password && !isAdminLogin) {
          throw new Error(
            "This account uses Google sign-in. Please continue with Google.",
          );
        }

        if (user.password) {
          const isValid = await comparePassword(
            credentials.password,
            user.password,
          );
          if (!isValid && !isAdminLogin) {
            throw new Error("Invalid password");
          }
        } else if (!isAdminLogin) {
          throw new Error("Invalid password");
        }

        if (isAdminLogin && !user.isAdmin) {
          await User.updateOne({ _id: user._id }, { $set: { isAdmin: true } });
          user = { ...user, isAdmin: true };
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image || "",
          authProvider: user.authProvider,
          isAdmin: Boolean(user.isAdmin),
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name || profile.email,
          email: profile.email,
          image: profile.picture || "",
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") {
        return true;
      }

      try {
        const normalizedEmail = normalizeEmail(user.email || "");
        if (!normalizedEmail) {
          return false;
        }

        try {
          await connectDB();
        } catch (_dbError) {
          upsertFallbackUser({
            id: user.id || `google-${normalizedEmail}`,
            name: user.name || profile?.name || "Google User",
            email: normalizedEmail,
            image: user.image || profile?.picture || "",
            authProvider: "google",
          });
          return true;
        }

        await ensureUser({
          email: normalizedEmail,
          name: user.name || profile?.name || "Google User",
          image: user.image || profile?.picture || "",
          authProvider: "google",
        });
      } catch (error) {
        console.error("Google sign-in callback error:", error);
        return true;
      }

      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        let mongoId = user.id;

        if (user.email) {
          try {
            await connectDB();
            const dbUser = await User.findOne({
              email: normalizeEmail(user.email),
            }).lean();

            if (dbUser?._id) {
              mongoId = dbUser._id.toString();
            }
          } catch (error) {
            console.error("JWT user lookup failed:", error.message);
          }
        }

        token.id = mongoId;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.authProvider =
          user.authProvider || account?.provider || "credentials";
        token.isAdmin = Boolean(user.isAdmin);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id || token.sub;
        session.user.name = token.name || session.user.name;
        session.user.email = token.email || session.user.email;
        session.user.image = token.picture || session.user.image;
        session.user.authProvider = token.authProvider || "credentials";
        session.user.isAdmin = Boolean(token.isAdmin);
      }
      return session;
    },
  },
};
