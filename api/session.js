export const config = { runtime: "edge" };

import { DEFAULT_MODEL, MAX_IMAGE_MB, MAX_INPUT_CHARS, jsonResponse } from "../lib/tutor.js";
import { getSession, randomId } from "../lib/store.js";

const COOKIE = "tutor_sid";

export default async function handler(request) {
  const env = process.env;
  const header = request.headers.get("cookie") || "";
  const match = header.split(";").map((p) => p.trim()).find((p) => p.startsWith(COOKIE + "="));
  let sid = match ? match.slice(COOKIE.length + 1) : "";
  let isNew = false;
  if (!/^[0-9a-f]{32}$/.test(sid)) { sid = randomId(); isNew = true; }
  const session = await getSession(env, `web:${sid}`);
  const headers = isNew ? { "set-cookie": `${COOKIE}=${sid}; Path=/; Max-Age=7200; HttpOnly; SameSite=Lax; Secure` } : {};
  return jsonResponse({
    configured: Boolean(env.GEMINI_API_KEY),
    provider: "gemini",
    model: env.GEMINI_MODEL || DEFAULT_MODEL,
    history: (session.turns || []).map((t) => ({ role: t.role || t.r, text: t.text || t.x })),
    limits: { max_image_mb: MAX_IMAGE_MB, max_input_chars: MAX_INPUT_CHARS, requests: 10, window_minutes: 5 },
  }, 200, headers);
}
