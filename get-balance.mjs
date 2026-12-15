\
import { json, getTelegramUser, sbFetch } from "./utils.mjs";

export default async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "Method not allowed" });
  try {
    const user = getTelegramUser(event);
    if (!user?.id) return json(401, { error: "Unauthorized" });
    const rows = await sbFetch(`players?telegram_id=eq.${encodeURIComponent(String(user.id))}&select=balance&limit=1`);
    return json(200, { balance: Number(rows?.[0]?.balance ?? 5000) });
  } catch (e) {
    console.error(e);
    return json(500, { error: "Could not get balance" });
  }
};
