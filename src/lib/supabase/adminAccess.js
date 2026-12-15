import "server-only";

export async function getVerifiedAdmin(supabase) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("account_type,is_suspended")
    .eq("id", user.id)
    .single();
  if (profileError) throw profileError;
  if (profile.account_type !== "admin" || profile.is_suspended) return null;
  return user;
}
