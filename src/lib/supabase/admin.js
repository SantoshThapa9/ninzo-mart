import "server-only";

import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase URL and a server-only secret key must be configured.",
    );
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

export async function ensureOrderProofSecret() {
  const secret = process.env.ORDER_PROOF_SECRET;
  if (!secret) {
    throw new Error("ORDER_PROOF_SECRET is not configured.");
  }

  const { error } = await createAdminClient().rpc(
    "configure_order_proof_secret",
    { p_secret: secret },
  );
  if (error) throw error;
}
