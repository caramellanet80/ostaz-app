export const config = { runtime: "edge" };

import { jsonResponse } from "../lib/tutor.js";
import { resetSession } from "../lib/store.js";

const COOKIE = "tutor_sid";

export default async function handler(request) {
  const header = request.headers.get("cookie") || "";
  const match = header.split(";").map((p) => p.trim()).find((p) => p.startsWith(COOKIE + "="));
  const sid = match ? match.slice(COOKIE.length + 1) : "";
  if (/^[0-9a-f]{32}$/.test(sid)) await resetSession(process.env, `web:${sid}`);
  return jsonResponse({ ok: true }, 200);
}
