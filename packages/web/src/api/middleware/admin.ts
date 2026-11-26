import { ORPCError } from "@orpc/server";
import { base } from "../__core/app";
import { requireSupabase } from "../services/supabase";

export const admin = base.use(async ({ context, next }) => {
  const token = /^Bearer ([^\s]+)$/i.exec(context.headers.get("authorization") || "")?.[1];
  if (!token) throw new ORPCError("UNAUTHORIZED");
  const db = requireSupabase();
  const {
    data: { user },
    error,
  } = await db.auth.getUser(token);
  if (error || !user) throw new ORPCError("UNAUTHORIZED");
  const { data: member, error: roleError } = await db
    .from("store_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError)
    throw new ORPCError("SERVICE_UNAVAILABLE", {
      message: "Admin roles are not available. Apply the Supabase migration first.",
    });
  if (!member)
    throw new ORPCError("FORBIDDEN", { message: "This account does not have store admin access." });
  return next({ context: { db, user } });
});
