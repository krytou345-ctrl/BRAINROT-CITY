import { createClient } from "@supabase/supabase-js";

export function json(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json"
    }
  });
}

export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase environment variables");
  }

  return createClient(url, key);
}

export async function getTelegramUser(req) {
  const body = await req.json();
  const initData = body.initData;

  if (!initData) {
    throw new Error("Missing Telegram initData");
  }

  const params = new URLSearchParams(initData);
  const userData = params.get("user");

  if (!userData) {
    throw new Error("Missing Telegram user");
  }

  const user = JSON.parse(userData);

  if (!user.id) {
    throw new Error("Invalid Telegram user");
  }

  return user;
}
