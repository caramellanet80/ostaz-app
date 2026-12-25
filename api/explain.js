export const config = { runtime: "edge" };

import { MAX_IMAGE_MB, MAX_INPUT_CHARS, tutorReply, jsonResponse, MSG_GENERIC } from "../lib/tutor.js";
import { getSession, saveSession, randomId, rateLimitCheck } from "../lib/store.js";

const MSG_TOO_BIG = "الصورة كبيرة أوي. صغّرها شوية أو خد سكرين شوت تاني وابعتها.";
const COOKIE = "tutor_sid";

function sidFrom(request) {
  const header = request.headers.get("cookie") || "";
  const match = header.split(";").map((p) => p.trim()).find((p) => p.startsWith(COOKIE + "="));
  const value = match ? match.slice(COOKIE.length + 1) : "";
  if (/^[0-9a-f]{32}$/.test(value)) return { sid: value, isNew: false };
  return { sid: randomId(), isNew: true };
}

export default async function handler(request) {
  if (request.method !== "POST") return jsonResponse({ detail: "method not allowed" }, 405);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ detail: "الطلب مش مفهوم." }, 400);
  }

  const env = process.env;
  const text = String(body.text || "").trim();
  if (text.length > MAX_INPUT_CHARS) {
    return jsonResponse({ detail: `الكود طويل أوي. ابعت الجزء اللي فيه المشكلة بس (أقصى حد ${MAX_INPUT_CHARS} حرف).` }, 413);
  }

  const images = [];
  if (body.image && typeof body.image === "string" && body.image.includes(",")) {
    const encoded = body.image.slice(body.image.indexOf(",") + 1);
    if (encoded.length > MAX_IMAGE_MB * 1024 * 1024 * 1.4) return jsonResponse({ detail: MSG_TOO_BIG }, 400);
    const mime = (body.image.slice(0, body.image.indexOf(";")) || "").replace("data:", "") || "image/png";
    images.push({ mime, data: encoded });
  }

  if (!text && !images.length) {
    return jsonResponse({ detail: "اكتب الكود أو ابعت صورة الأول، وبعدين دوس «اشرحلي»." }, 400);
  }

  const { sid, isNew } = sidFrom(request);
  const key = `web:${sid}`;
  const session = await getSession(env, key);

  const wait = rateLimitCheck(session, 10, 300);
  if (wait > 0) {
    await saveSession(env, key, session);
    return jsonResponse({ detail: "استنى شوية يا بطل 🙂 بعتّ أسئلة كتير. جرّب تاني بعد دقيقة." }, 429);
  }

  try {
    const result = await tutorReply(env, session, text, images, String(body.mode || "auto"));
    session.attempts = result.attempts;
    session.turns = result.state ? result.state.turns : session.turns;
    await saveSession(env, key, session);
    const headers = {};
    if (isNew) headers["set-cookie"] = `${COOKIE}=${sid}; Path=/; Max-Age=7200; HttpOnly; SameSite=Lax; Secure`;
    return jsonResponse({ reply: result.answer, stage: result.stage, attempts: result.attempts }, 200, headers);
  } catch (error) {
    const message = error && error.userMessage ? error.userMessage : MSG_GENERIC;
    const status = error && error.status ? error.status : 502;
    return jsonResponse({ detail: message }, status);
  }
}
