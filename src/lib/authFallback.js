import { comparePassword, normalizeEmail } from "@/lib/authUtils";

const fallbackUsers =
  globalThis.__geerAuthFallbackUsers ??
  (globalThis.__geerAuthFallbackUsers = new Map());

export { normalizeEmail, hashPassword, comparePassword } from "@/lib/authUtils";

export function getFallbackUser(email) {
  const normalizedEmail = normalizeEmail(email);
  return normalizedEmail ? fallbackUsers.get(normalizedEmail) || null : null;
}

export function upsertFallbackUser(userData) {
  const normalizedEmail = normalizeEmail(userData?.email);

  if (!normalizedEmail) {
    return null;
  }

  const existingUser = fallbackUsers.get(normalizedEmail);
  const nextUser = {
    id: userData?.id || existingUser?.id || `fallback-${Date.now()}`,
    name: userData?.name || existingUser?.name || "User",
    email: normalizedEmail,
    image: userData?.image || existingUser?.image || "",
    password: userData?.password || existingUser?.password || null,
    authProvider: userData?.authProvider || existingUser?.authProvider || "credentials",
    isAdmin: Boolean(userData?.isAdmin ?? existingUser?.isAdmin ?? false),
  };

  fallbackUsers.set(normalizedEmail, nextUser);
  return nextUser;
}

export function removeFallbackUser(email) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    return;
  }

  fallbackUsers.delete(normalizedEmail);
}
