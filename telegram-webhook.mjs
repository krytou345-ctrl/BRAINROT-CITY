\
import { json, sbFetch, telegram } from "./utils.mjs";

export default async (event) => {
  if (event.httpMethod !== "POST") return json(405, { ok: false });
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && event.headers?.["x-telegram-bot-api-secret-token"] !== secret)
    return json(401, { ok: false });

  try {
    const update = JSON.parse(event.body || "{}");
    if (update.pre_checkout_query) {
      await telegram("answerPreCheckoutQuery", {
        pre_checkout_query_id: update.pre_checkout_query.id,
        ok: true
      });
    }
    const payment = update.message?.successful_payment;
    if (payment) {
      const payload = String(payment.invoice_payload || "");
      if (!payload.startsWith("bc_")) return json(200, { ok: true });
      const id = payload.slice(3);
      await sbFetch("rpc/credit_stars_payment", {
        method: "POST",
        body: JSON.stringify({
          p_payment_id: id,
          p_telegram_payment_charge_id: payment.telegram_payment_charge_id,
          p_total_amount: payment.total_amount,
          p_currency: payment.currency
        })
      });
    }
    return json(200, { ok: true });
  } catch (e) {
    console.error(e);
    return json(500, { ok: false });
  }
};
