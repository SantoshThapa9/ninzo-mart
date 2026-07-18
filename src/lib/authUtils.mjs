import bcrypt from "bcryptjs";

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export async function hashPassword(password) {
  const passwordValue = String(password ?? "");

  if (!passwordValue) {
    return null;
  }

  return bcrypt.hash(passwordValue, 10);
}

export async function comparePassword(candidatePassword, storedPassword) {
  if (!candidatePassword || !storedPassword) {
    return false;
  }

  return bcrypt.compare(String(candidatePassword), storedPassword);
}
