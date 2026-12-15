import { timingSafeEqual } from "node:crypto";

const roleEnvironmentVariables = {
  admin: "ADMIN_PASS",
};

export function verifyConfiguredRoleCode(role, suppliedCode) {
  const variable = roleEnvironmentVariables[role];
  if (!variable) throw new Error(`Unsupported account role: ${role}`);

  const configuredCode = process.env[variable];
  if (!configuredCode) throw new Error(`${variable} is not configured`);

  const supplied = Buffer.from(suppliedCode);
  const configured = Buffer.from(configuredCode);
  return (
    supplied.length === configured.length &&
    timingSafeEqual(supplied, configured)
  );
}
