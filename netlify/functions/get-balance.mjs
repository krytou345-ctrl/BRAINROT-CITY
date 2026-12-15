import { getSupabase, json, getTelegramUser } from "./utils.mjs";

export default async (req) => {
  if (req.method !== "GET") {
    return json(405, { ok: false, error: "Method not allowed" });
  }

  try {
    const user = await getTelegramUser(req);
    if (!user?.id) {
      return json(401, { ok: false, error: "Unauthorized" });
    }

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("players")
      .select("balance")
      .eq("telegram_id", String(user.id))
      .maybeSingle();

    if (error) throw error;

    return json(200, {
      ok: true,
      balance: data?.balance ?? 5000
    });
  } catch (error) {
    return json(500, {
      ok: false,
      error: "Could not get balance"
    });
  }
};
