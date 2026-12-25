export const config = { runtime: "edge" };

import { handleUpdate } from "../lib/telegram.js";

export default async function handler(request) {
  const env = process.env;
  const secret = env.WEBHOOK_SECRET || "";
  if (secret && request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return new Response("forbidden", { status: 403 });
  }
  const update = await request.json().catch(() => null);
  if (!update) return new Response("ok");
  try {
    await handleUpdate(env, update);
  } catch (error) {
    console.error("tg error", error);
  }
  return new Response("ok");
}
