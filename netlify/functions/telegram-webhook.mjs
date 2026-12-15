
import { getSupabase, json } from "./utils.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return json(405, { ok: false, error: "Method not allowed" });
  }

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const receivedSecret = req.headers.get("x-telegram-bot-api-secret-token");

  if (!secret || receivedSecret !== secret) {
    return json(401, { ok: false, error: "Unauthorized" });
  }

  try {
    const update = await req.json();
    const token = process.env.BOT_TOKEN;

    if (!token) throw new Error("Missing bot token");

    if (update.pre_checkout_query) {
      const query = update.pre_checkout_query;

      await fetch(`https://api.telegram.org/bot${token}/answerPreCheckoutQuery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pre_checkout_query_id: query.id,
          ok: true
        })
      });
    }

    const payment = update.message?.successful_payment;

    if (payment) {
      const supabase = getSupabase();

      const { error } = await supabase.rpc("credit_stars_payment", {
        p_payment_id: payment.invoice_payload,
        p_telegram_payment_charge_id: payment.telegram_payment_charge_id,
        p_total_amount: payment.total_amount,
        p_currency: payment.currency
      });

      if (error) throw error;
    }

    return json(200, { ok: true });
  } catch (error) {
    return json(500, { ok: false, error: "Webhook processing failed" });
  }
};
