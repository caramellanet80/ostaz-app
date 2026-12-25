// بوت تيليجرام على webhook — نفس نواة الموقع

import { tutorReply } from "./tutor.js";
import { getSession, saveSession, resetSession, rateLimitCheck } from "./store.js";

const MAX_CHARS = 4000;
const RATE_LIMIT_REQUESTS = 10;
const RATE_LIMIT_WINDOW_SECONDS = 300;

export const START_TEXT =
  "أهلًا يا بطل 👋\n" +
  "أنا أستاذ كود، هساعدك تفهم الكود بتاعك.\n\n" +
  "ابعتلي:\n" +
  "• الكود اللي كتبته (نص عادي)، أو\n" +
  "• صورة/سكرين شوت من المسألة أو من الشاشة\n" +
  "• فصل/درس كامل وعايزه مشروح: ابعت صورة من صفحته أو انسخ نصه\n\n" +
  "وأنا هقولك الغلط فين وليه، وأشرحلك الفكرة ببساطة، وأمشي معاك خطوة خطوة.\n\n" +
  "الأوامر: /help للمساعدة، /new تبدأ من الأول.";

export const HELP_TEXT =
  "إزاي تستخدمني:\n" +
  "1) ابعت الكود بتاعك كنص، أو صورة واضحة من الشاشة.\n" +
  "2) لو الكود فيه غلط، هقولك الغلط فين وليه، وأسيبك تحاول تاني.\n" +
  "3) لو حاولت أو طلبت الحل، هشرحلك الحل كامل خطوة بخطوة.\n" +
  "4) عندك فصل/درس كامل وعايزه مشروح؟ ابعت صورة من صفحته أو انسخ نصه، وأنا أشرحه بالتفصيل: الفكرة، الحل خطوة بخطوة، وليه كده.\n\n" +
  "الأوامر:\n" +
  "/start البداية\n" +
  "/help المساعدة دي\n" +
  "/new نبدأ محادثة جديدة من غير ذاكرة قديمة\n\n" +
  "ملاحظة: أنا مدرّس برمجة بس. مش بدخل على أي منصة تعليمية ومش بحل فصول أو امتحانات تلقائي.";

const ACTION_KEYBOARD = {
  inline_keyboard: [
    [{ text: "عايز الحل الكامل", callback_data: "solution" }],
    [{ text: "اشرح الفصل بالتفصيل", callback_data: "lesson" }],
  ],
};

const MSG_TOO_BIG = "الصورة كبيرة أوي. صغّرها شوية أو خد سكرين شوت تاني وابعتها.";
const MSG_NOT_IMAGE = "الملف ده مش صورة. ابعتها PNG أو JPG.";

function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function toTelegramHtml(raw) {
  const parts = String(raw || "").split("```");
  let out = "";
  parts.forEach((chunk, index) => {
    if (index % 2 === 1) {
      const body = chunk.replace(/^[a-zA-Z0-9+#-]*\n/, "").replace(/\s+$/, "");
      out += `<pre>${escapeHtml(body)}</pre>`;
      return;
    }
    let safe = escapeHtml(chunk);
    safe = safe.replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>");
    safe = safe.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    out += safe;
  });
  return out.trim();
}

export function splitMessage(text, limit = MAX_CHARS) {
  const chunks = [];
  let remaining = String(text || "").trim();
  while (remaining.length > limit) {
    let cut = remaining.lastIndexOf("\n", limit);
    if (cut < limit / 2) cut = limit;
    chunks.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks.length ? chunks : [""];
}

async function tgApi(env, method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload || {}),
  });
  try {
    return await res.json();
  } catch {
    return { ok: false, description: "bad json from telegram" };
  }
}

async function send(env, chatId, text, withKeyboard) {
  const results = [];
  const chunks = splitMessage(text);
  for (let i = 0; i < chunks.length; i += 1) {
    const isLast = i === chunks.length - 1;
    const base = {
      chat_id: chatId,
      disable_web_page_preview: true,
      reply_markup: isLast && withKeyboard ? ACTION_KEYBOARD : undefined,
    };
    let data = await tgApi(env, "sendMessage", {
      ...base,
      text: toTelegramHtml(chunks[i]),
      parse_mode: "HTML",
    });
    if (!data || !data.ok) {
      data = await tgApi(env, "sendMessage", { ...base, text: chunks[i] });
    }
    results.push(data);
  }
  return results;
}

function sniffMime(bytes) {
  const b = bytes;
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return "image/gif";
  if (
    b.length >= 12 &&
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

function bytesToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x2000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function downloadFile(env, fileId) {
  const info = await tgApi(env, "getFile", { file_id: fileId });
  const path = info && info.result && info.result.file_path;
  if (!path) return null;
  const res = await fetch(`https://api.telegram.org/file/bot${env.TELEGRAM_BOT_TOKEN}/${path}`);
  if (!res.ok) return null;
  return await res.arrayBuffer();
}

function prepareImage(buffer) {
  if (!buffer || !buffer.byteLength) throw new Error(MSG_NOT_IMAGE);
  if (buffer.byteLength > 6 * 1024 * 1024) throw new Error(MSG_TOO_BIG);
  const mime = sniffMime(new Uint8Array(buffer));
  if (!mime) throw new Error(MSG_NOT_IMAGE);
  return { mime, data: bytesToBase64(buffer) };
}

async function runTutor(env, chatId, userId, text, images, mode) {
  const key = `tg:${userId}`;
  await tgApi(env, "sendChatAction", { chat_id: chatId, action: "typing" }).catch(() => {});

  const session = await getSession(env, key);
  const wait = rateLimitCheck(session, RATE_LIMIT_REQUESTS, RATE_LIMIT_WINDOW_SECONDS);
  if (wait > 0) {
    await saveSession(env, key, session);
    await send(env, chatId, "استنى شوية يا بطل 🙂 بعتّ رسايل كتير. جرّب تاني بعد دقيقة.", false);
    return { ok: false, stage: "rate_limited" };
  }

  try {
    const result = await tutorReply(env, session, text, images, mode);
    session.attempts = result.attempts;
    session.turns = result.state ? result.state.turns : session.turns;
    await saveSession(env, key, session);
    const withKeyboard = result.stage === "hint" || result.stage === "no_code";
    const sent = await send(env, chatId, result.answer, withKeyboard);
    return {
      ok: true,
      stage: result.stage,
      attempts: result.attempts,
      sent: sent.map((r) => ({ ok: r && r.ok, error: r && r.description })),
    };
  } catch (error) {
    const message =
      error && error.userMessage ? error.userMessage : "حصلت مشكلة غير متوقعة. جرّب تاني بعد لحظات.";
    await send(env, chatId, message, false);
    return { ok: false, stage: "error", error: message };
  }
}

export async function handleUpdate(env, update) {
  const callback = update.callback_query;
  if (callback) {
    const message = callback.message || {};
    const chatId = (message.chat || {}).id;
    const userId = (callback.from || {}).id || chatId;
    await tgApi(env, "answerCallbackQuery", { callback_query_id: callback.id });
    if (!chatId) return { ok: false };
    if (callback.data === "solution") {
      return runTutor(env, chatId, userId, "عايز الحل الكامل خطوة خطوة.", [], "solution");
    }
    if (callback.data === "lesson") {
      return runTutor(
        env,
        chatId,
        userId,
        "اشرح الفصل بالتفصيل: الفكرة، الحل خطوة خطوة، وليه كده.",
        [],
        "lesson"
      );
    }
    return { ok: true };
  }

  const message = update.message || update.edited_message;
  if (!message) return { ok: false };

  const chatId = (message.chat || {}).id;
  const userId = (message.from || {}).id || chatId;
  if (!chatId) return { ok: false };

  const text = String(message.text || "").trim();

  if (text.startsWith("/")) {
    const command = text.split(/[\s@]/)[0];
    if (command === "/start") {
      await send(env, chatId, START_TEXT, false);
      return { ok: true, stage: "start" };
    }
    if (command === "/new" || command === "/reset") {
      await resetSession(env, `tg:${userId}`);
      await send(env, chatId, "تمام، بدأنا من الأول ✨ ابعت الكود الجديد بتاعك.", false);
      return { ok: true, stage: "reset" };
    }
    await send(env, chatId, HELP_TEXT, false);
    return { ok: true, stage: "help" };
  }

  if (Array.isArray(message.photo) && message.photo.length) {
    try {
      const buffer = await downloadFile(env, message.photo[message.photo.length - 1].file_id);
      const image = prepareImage(buffer);
      return await runTutor(env, chatId, userId, String(message.caption || "").trim(), [image], "auto");
    } catch (error) {
      await send(env, chatId, error.message || "مش قادر أنزّل الصورة. ابعتها تاني بعد لحظات.", false);
      return { ok: false };
    }
  }

  if (message.document && String(message.document.mime_type || "").startsWith("image/")) {
    try {
      const buffer = await downloadFile(env, message.document.file_id);
      const image = prepareImage(buffer);
      return await runTutor(env, chatId, userId, String(message.caption || "").trim(), [image], "auto");
    } catch (error) {
      await send(env, chatId, error.message || "مش قادر أنزّل الصورة. ابعتها تاني بعد لحظات.", false);
      return { ok: false };
    }
  }

  if (text) return runTutor(env, chatId, userId, text, [], "auto");

  if (message.document) {
    await send(env, chatId, "ابعت الصورة كصورة عادية (مش ملف)، أو اكتب الكود كنص.", false);
    return { ok: true };
  }

  await send(env, chatId, "أنا بفهم الكود المكتوب والصور بس 🙂 ابعت الكود بتاعك كنص أو صورة من المسألة.", false);
  return { ok: true };
}

export async function setupWebhook(env, baseUrl) {
  const payload = {
    url: `${baseUrl}/tg`,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  };
  if (env.WEBHOOK_SECRET) payload.secret_token = env.WEBHOOK_SECRET;
  const hook = await tgApi(env, "setWebhook", payload);
  const me = await tgApi(env, "getMe", {});
  const commands = await tgApi(env, "setMyCommands", {
    commands: [
      { command: "start", description: "البداية" },
      { command: "help", description: "المساعدة" },
      { command: "new", description: "جلسة جديدة" },
    ],
  });
  const info = await tgApi(env, "getWebhookInfo", {});
  return { hook, me, commands, info };
}
