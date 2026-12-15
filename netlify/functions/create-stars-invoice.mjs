import { getSupabase, json, getTelegramUser } from "./utils.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return json(405, { ok: false, error: "Method not allowed" });
  }

  try {
    const user = await getTelegramUser(req);
    if (!user?.id) {
      return json(401, { ok: false, error: "Unauthorized" });
    }

    const body = await req.json();
    const stars = Number(body.stars);

    const packages = {
      10: 10000,
      50: 55000,
      100: 120000,
      250: 325000,
      500: 700000
    };

    const bgAmount = packages[stars];
    if (!bgAmount) {
      return json(400, { ok: false, error: "Invalid Stars amount" });
    }

    const token = process.env.BOT_TOKEN;
    if (!token) throw new Error("Missing bot token");

    const supabase = getSupabase();

    const { error: playerError } = await supabase
      .from("players")
      .upsert({ telegram_id: String(user.id) }, { onConflict: "telegram_id" });

    if (playerError) throw playerError;

    const { data: payment, error } = await supabase
      .from("pending_stars_payments")
      .insert({
        telegram_id: String(user.id),
        stars,
        bg_amount: bgAmount
      })
      .select("id")
      .single();

    if (error) throw error;

    const response = await fetch(
      `https://api.telegram.org/bot${token}/createInvoiceLink`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${bgAmount.toLocaleString("en-US")} BG`,
          description: `Пополнение баланса на ${bgAmount} BG`,
          payload: payment.id,
          currency: "XTR",
          prices: [{ label: `${stars} Stars`, amount: stars }]
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      throw new Error("Telegram invoice creation failed");
    }

    return json(200, { ok: true, invoice_url: result.result });
  } catch (error) {
    return json(500, { ok: false, error: "Invoice creation failed" });
  }
};
