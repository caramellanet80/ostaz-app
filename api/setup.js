export const config = { runtime: "edge" };

import { setupWebhook } from "../lib/telegram.js";
import { jsonResponse } from "../lib/tutor.js";

export default async function handler(request) {
  const env = process.env;
  const url = new URL(request.url);
  const key = url.searchParams.get("key") || request.headers.get("x-admin-key") || "";
  if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return jsonResponse({ detail: "مش مسموح." }, 403);
  const base = `${url.protocol}//${url.host}`;
  const result = await setupWebhook(env, base);
  return jsonResponse({
    base,
    me: result.me && result.me.result ? result.me.result.username : null,
    webhook_ok: result.hook && result.hook.ok,
    webhook_error: result.hook && result.hook.description,
    url: result.info && result.info.result ? result.info.result.url : null,
    pending: result.info && result.info.result ? result.info.result.pending_update_count : null,
    last_error: result.info && result.info.result ? result.info.result.last_error_message : null,
  }, 200);
}
