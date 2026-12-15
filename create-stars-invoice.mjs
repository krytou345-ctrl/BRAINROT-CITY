\
import { json, getTelegramUser, sbFetch, telegram } from "./utils.mjs";

export default async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  try {
    const user = getTelegramUser(event);
    if (!user?.id) return json(401, { error: "Open the Mini App from Telegram" });
    const { stars } = JSON.parse(event.body || "{}");
    const amount = Math.floor(Number(stars));
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 10000)
      return json(400, { error: "Invalid Stars amount" });

    const userId = String(user.id);
    await sbFetch("players?on_conflict=telegram_id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ telegram_id: userId })
    });

    const rows = await sbFetch("pending_stars_payments", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ telegram_id: userId, stars: amount, bg_amount: Math.floor(amount * 1.25) })
    });
    const payment = rows?.[0];
    if (!payment?.id) throw new Error("Could not create pending payment");

    const invoiceLink = await telegram("createInvoiceLink", {
      title: "Пополнение BRAINROT CITY",
      description: `${Math.floor(amount * 1.25)} BG за ${amount} Telegram Stars`,
      payload: `bc_${payment.id}`,
      currency: "XTR",
      prices: [{ label: `${Math.floor(amount * 1.25)} BG`, amount }]
    });
    return json(200, { invoiceLink });
  } catch (e) {
    console.error(e);
    return json(500, { error: "Could not create invoice" });
  }
};
