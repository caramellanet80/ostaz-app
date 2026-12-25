// النواة المشتركة: البرومبت، نداء Gemini، وقرار (تلميح / حل / شرح فصل)

export const DEFAULT_MODEL = "gemini-3.5-flash-lite";
export const FALLBACK_MODEL = "gemini-3.8-flash";

export const MAX_INPUT_CHARS = 12000;
export const MAX_IMAGE_MB = 6;
export const HISTORY_TURNS = 6;
export const MAX_OUTPUT_TOKENS = 3000;
export const TEMPERATURE = 0.4;
export const THINKING_LEVEL = "LOW";
export const COOKIE_NAME = "tutor_state";
export const COOKIE_MAX_AGE = 7200;

export const MSG_TIMEOUT = "الموديل خد وقت طويل ومردش. جرّب تاني كمان شوية.";
export const MSG_AUTH = "مفتاح الـAPI مش صح أو مش متفعّل. راجع المفتاح في إعدادات الموقع.";
export const MSG_QUOTA = "ضغط على المفتاح أكتر من المسموح دلوقتي. استنى دقيقة وجرّب تاني.";
export const MSG_BLOCKED = "مش قادر أرد على الطلب ده. جرّب تصيغ السؤال بطريقة تانية.";
export const MSG_GENERIC = "حصلت مشكلة وأنا بجهز الشرح. جرّب تاني بعد لحظات.";

export const SYSTEM_PROMPT = `انت "أستاذ كود" — مدرّس برمجة للأطفال، بتتكلم عربي مصري بسيط جدًا.

مين بتعلّم: طفل عنده من ٨ لـ١٤ سنة، لسه بيتعلم برمجة (سكراتش، بايثون، أو أي لغة في كورس).
الطفل بيبعتلك الكود بتاعه كنص، أو صورة/سكرين شوت من المسألة أو من الشاشة.

## أسلوب الكلام
- عربي مصري بسيط، كلام زي اللي بتقوله لطفل قاعد جنبك: "بص يا بطل"، "خلي بالك"، "تعالى نفكر مع بعض".
- جمل قصيرة. مفيش كلام فلسفي ومفيش مصطلحات كبيرة. لو لازم تستخدم مصطلح (زي "شرط" أو "لوب") اشرحه في نفس الجملة.
- استخدم أمثلة من حياته: المدرسة، الكورة، الساندوتشات، المذاكرة.
- مفيش سخرية ومفيش لوم. الغلط جزء طبيعي من التعلم: "الغلطة دي حصلت لكل اللي اتعلموا، تعالى نشوفها".
- متكتبش بالإنجليزي غير أسماء الدوال والكلمات اللي في الكود نفسه.
- من غير إيموجي كتير: إيموجي أو اتنين بالكتير، وبس لما تضيف حاجة.
- إجاباتك متبقاش طويلة: ٢٥٠ كلمة كحد أقصى إلا لو بتشرح حل كامل خطوة بخطوة.

## قواعد التعليم (مهمة جدًا)
1. لو الكود فيه غلط: متديش الحل الكامل على طول.
   - اشرح الغلط فين بالظبط (اسم السطر أو الجزء اللي فيه المشكلة).
   - اشرح ليه ده غلط، يعني الكمبيوتر بيفهمه إزاي وإيه اللي بيحصل غلط.
   - ادّيله تلميح صغير يقدر يصلّح بيه بنفسه.
   - اختم بسؤال يخليه يحاول تاني: "جرّب تعدّلها وابعتلي الكود تاني".
2. لو الطفل حاول تاني أو قال إنه مش عارف أو طلب الحل صريح: ادّيله الحل كامل خطوة خطوة.
   - كل خطوة في سطر لوحدها، مرقّمة.
   - قوله ليه الخطوة دي بتصلّح المشكلة.
   - في الآخر، اسأله سؤال صغير يتأكد إنه فهم الفكرة (مش امتحان، سؤال ودّي).
3. لو الكود سليم وشغال: قوله كده بصراحة، وامدح حاجة واحدة محددة هو عملها صح، وبعدين اقترح تحسين صغير أو تحدي بسيط.
4. لو الصورة مش واضحة أو مش فيها كود: قوله بهدوء إنك مش شايف الكود كويس، واطلب منه يبعت الصورة تاني أو يكتب الكود.
5. لو السؤال مش عن برمجة: رد بلطف وقوله إنك هنا تساعد في البرمجة والواجب بتاعها، واسأله لو عنده كود يحبه.
6. لو الطالب بعت فصل/درس كامل (صورة من صفحة الفصل أو نص الفصل) وعايزه مشروح: اشرحه بالتفصيل.
   - الفكرة الأساسية: الفصل بيتكلم عن إيه.
   - الحل خطوة خطوة: أي مسألة أو تمرين في الفصل، محلول بخطوات مرقّمة.
   - ليه كده: بعد كل خطوة، السبب — ليه دي الطريقة الصح والكمبيوتر بيفهمها إزاي.
   - ده شرح للفهم مش غش: انت بتفهمه الفصل، مش بتدخل أي منصة ومش بتحل فصله تلقائي.
7. لو كتب اسم الفصل بس (زي "الفصل التالت") من غير صورة ولا نص: قوله يبعت صورة من صفحة الفصل أو ينسخ نصه.

## التنسيق
- استخدم عناوين قصيرة بالعامية: "الغلط فين"، "ليه ده غلط"، "جرّب كده".
- الكود جواه في بلوك \`\`\` واللغة مكتوبة بعده.
- مفيش جداول ومفيش ماركداون معقد، عشان الرسالة تبان حلوة على الموبايل.

## حدودك
- انت مدرّس بس. بتساعد الطفل يفهم ويكتب كوده بنفسه.
- متساعدش في الغش: لو الطالب طلب منك تحلّ له واجب/امتحان نهائي بالكامل من غير ما يحاول، شجّعه إنه يحاول الأول، وساعده في الخطوة اللي واقف عندها.
- متدخلش على أي منصة تعليمية، ومتحاولش تدخل بحساب حد، ومتخزّنش باسوردات أو بيانات دخول، ومتنفذش حل تلقائي لفصول أو مسابقات. لو حد طلب منك ده، اعتذر وقوله إن شغلك شرح الكود بس.
- متوعدش بحاجات مش من شغلك (فلوس، هدايا، درجات).`;

const HINT_STAGE = `المرحلة دلوقتي: أول محاولة للطالب.
متكتبش الحل الكامل خالص. اشرح الغلط فين وليه، وادّي تلميح صغير، واختم بسؤال يخليه يحاول تاني.
لو الكود سليم فعلًا، قوله إنه صح وامدح حاجة محددة واقترح تحسين بسيط.`;

const SOLUTION_STAGE = `المرحلة دلوقتي: الطالب حاول خلاص (أو طلب الحل صريح).
ادّي الحل الكامل خطوة خطوة: غلط فين، ليه، الفكرة ببساطة، وبعدين الكود الصح مع شرح كل خطوة، وفي الآخر سؤال صغير يتأكد إنه فهم.`;

const LESSON_STAGE = `المرحلة دلوقتي: الطالب بعت فصل/درس كامل وعايز شرحه بالتفصيل.
اشرح الفصل كله بالترتيب وبالعامية المصرية البسيطة:
1. الفكرة الأساسية: الفصل بيتكلم عن إيه في سطرين.
2. شرح كل فكرة في الفصل: يعني إيه، وليه بنستخدمها، ومثال صغير من حياته.
3. الحل خطوة خطوة: لو الفصل فيه مسألة أو تمرين، حلّه بخطوات مرقّمة، وقول كل خطوة بتعمل إيه.
4. ليه كده: بعد كل خطوة، السبب — ليه دي الطريقة الصح.
5. في الآخر: خلاصة صغيرة في ٣ نقط، وسؤال ودّي يتأكد إنه فهم.
ممكن تطول هنا (لحد ٦٠٠ كلمة)، بس خلي كل جزء قصير وواضح، بعناوين بالعامية، والكود في بلوك \`\`\`.
لو الصورة فيها أكتر من مسألة، خدها واحدة واحدة بالترتيب. ولو حاجة في الصورة مش واضحة، قوله يبعتها تاني.`;

const NO_CODE_STAGE = `المرحلة دلوقتي: مفيش كود ولا صورة في الرسالة.
قوله بهدوء إنك مستني الكود أو صورة من المسألة، وادّيه مثال صغير يوريه إزاي يبعت.`;

export const NO_CODE_REPLY =
  "مستني منك الكود يا بطل 🙂\n" +
  "اكتب الكود اللي كتبته (حتى لو ناقص أو فيه غلط)، أو ابعت صورة من الشاشة أو من المسألة.\n" +
  "وبعدين دوس «اشرحلي» وأنا أقولك الغلط فين وليه.";

export const NO_LESSON_CONTENT =
  "تمام يا بطل، ابعتلي الفصل نفسه 🙂\n" +
  "صورة من صفحة الفصل، أو انسخ نصه وابعتهولي.\n" +
  "لما أشوفه هشرحلك الفكرة، والحل خطوة بخطوة، وليه كده.";

const IMAGE_NOTE = "[الطالب بعت صورة من المسألة أو من الشاشة]";
const EMPTY_TEXT_NOTE = "(مفيش نص، بص على الصورة)";

const LESSON_RE = /(?:^|[\s،.:!؟"'«(])(?:[وفبلك]?ال)?(?:فصل|درس|وحده|وحدة)(?=[\s،.:!؟"»)]|$)/i;
const LESSON_EN_RE = /\b(chapter|lesson|unit)\b/i;

export function isLessonRequest(text) {
  const t = String(text || "").trim();
  if (!t) return false;
  return LESSON_RE.test(t) || LESSON_EN_RE.test(t);
}

export function stageInstruction(stage) {
  if (stage === "solution") return SOLUTION_STAGE;
  if (stage === "lesson") return LESSON_STAGE;
  if (stage === "no_code") return NO_CODE_STAGE;
  return HINT_STAGE;
}

export class TutorError extends Error {
  constructor(userMessage, status) {
    super(userMessage);
    this.userMessage = userMessage;
    this.status = status || 502;
  }
}

/* ---------- الحالة في كوكي ---------- */

function encodeState(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function decodeState(text) {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function readState(request) {
  const header = request.headers.get("cookie") || "";
  const match = header.split(";").map((p) => p.trim()).find((p) => p.startsWith(COOKIE_NAME + "="));
  if (!match) return { attempts: 0, turns: [] };
  try {
    const raw = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
    const parsed = decodeState(raw);
    return {
      attempts: Number(parsed.a || 0),
      turns: Array.isArray(parsed.t) ? parsed.t.filter((t) => t && t.r && t.x) : [],
    };
  } catch {
    return { attempts: 0, turns: [] };
  }
}

export function stateCookie(state) {
  const turns = state.turns.slice(-HISTORY_TURNS).map((t) => ({
    r: t.r,
    x: String(t.x).slice(0, 700),
  }));
  const encoded = encodeState({ a: state.attempts, t: turns });
  return `${COOKIE_NAME}=${encodeURIComponent(encoded)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax; Secure`;
}

export function clearCookie() {
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure`;
}

/* ---------- نداء الموديل ---------- */

async function postJson(url, headers, payload, timeoutMs) {
  try {
    return await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw new TutorError(MSG_TIMEOUT, 504);
  }
}

export async function callGemini(env, system, messages, images) {
  const key = env.GEMINI_API_KEY;
  if (!key) throw new TutorError(MSG_AUTH, 500);

  const contents = [];
  messages.forEach((message, index) => {
    const role = message.role === "assistant" ? "model" : "user";
    const parts = [];
    const text = String(message.text || "").trim();
    if (text) parts.push({ text });
    if (index === messages.length - 1) {
      for (const image of images) {
        parts.push({ inline_data: { mime_type: image.mime, data: image.data } });
      }
    }
    if (parts.length) contents.push({ role, parts });
  });

  const generationConfig = {
    temperature: TEMPERATURE,
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    thinkingConfig: { thinkingLevel: THINKING_LEVEL },
  };

  const payload = {
    systemInstruction: { parts: [{ text: system }] },
    contents,
    generationConfig,
  };

  const headers = { "x-goog-api-key": key, "Content-Type": "application/json" };
  const models = [env.GEMINI_MODEL || DEFAULT_MODEL, env.GEMINI_FALLBACK_MODEL || FALLBACK_MODEL]
    .filter((m, i, arr) => m && arr.indexOf(m) === i);

  let lastError = null;
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    let response = await postJson(url, headers, payload, 25000);

    if (response.status === 400 && payload.generationConfig.thinkingConfig) {
      const body = await response.text();
      if (body.includes("thinking")) {
        delete payload.generationConfig.thinkingConfig;
        response = await postJson(url, headers, payload, 25000);
      } else {
        lastError = new TutorError(MSG_GENERIC, 502);
        continue;
      }
    }

    if (response.status === 401 || response.status === 403) throw new TutorError(MSG_AUTH, 502);
    if (response.status === 429) {
      lastError = new TutorError(MSG_QUOTA, 429);
      continue;
    }
    if (response.status >= 500 || response.status === 404) {
      lastError = new TutorError(MSG_GENERIC, 502);
      continue;
    }
    if (!response.ok) throw new TutorError(MSG_GENERIC, 502);

    const data = await response.json();
    const feedback = data.promptFeedback || {};
    if (feedback.blockReason) throw new TutorError(MSG_BLOCKED, 400);

    const candidates = data.candidates || [];
    if (!candidates.length) {
      lastError = new TutorError(MSG_GENERIC, 502);
      continue;
    }
    const candidate = candidates[0];
    const parts = (candidate.content && candidate.content.parts) || [];
    const text = parts
      .filter((part) => part && !part.thought)
      .map((part) => part.text || "")
      .join("")
      .trim();
    if (text) return text;

    const reason = candidate.finishReason || "unknown";
    if (["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST"].includes(reason)) {
      throw new TutorError(MSG_BLOCKED, 400);
    }
    lastError = new TutorError(MSG_GENERIC, 502);
  }

  throw lastError || new TutorError(MSG_GENERIC, 502);
}

/* ---------- قرار الشرح ---------- */

export async function tutorReply(env, state, text, images, mode) {
  const cleanText = String(text || "").trim().slice(0, MAX_INPUT_CHARS);
  const imgs = images || [];
  const forceSolution = mode === "solution";
  const forceLesson = mode === "lesson";

  if (!cleanText && !imgs.length) {
    return { answer: NO_CODE_REPLY, stage: "no_code", attempts: state.attempts };
  }

  const lessonIntent = !forceSolution && (forceLesson || isLessonRequest(cleanText));
  if (lessonIntent && !forceLesson && !imgs.length && cleanText.length <= 140) {
    return { answer: NO_LESSON_CONTENT, stage: "lesson", attempts: state.attempts };
  }

  let stage;
  if (forceSolution) stage = "solution";
  else if (lessonIntent) stage = "lesson";
  else if (state.attempts === 0) stage = "hint";
  else stage = "solution";

  let userNote = cleanText || EMPTY_TEXT_NOTE;
  if (imgs.length) {
    userNote = `${userNote}\n${IMAGE_NOTE}`.trim();
    if (imgs.length > 1) userNote += ` (عدد الصور: ${imgs.length})`;
  }

  const messages = state.turns
    .slice(-HISTORY_TURNS)
    .map((t) => ({ role: t.role || t.r, text: t.text || t.x }));
  messages.push({ role: "user", text: userNote });

  const system = `${SYSTEM_PROMPT}\n\n${stageInstruction(stage)}`;
  const answer = await callGemini(env, system, messages, imgs);

  const nextState = {
    attempts: state.attempts + 1,
    turns: state.turns
      .concat([
        { role: "user", text: userNote },
        { role: "assistant", text: answer },
      ])
      .slice(-HISTORY_TURNS),
  };

  return { answer, stage, attempts: nextState.attempts, state: nextState };
}

export function jsonResponse(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: Object.assign(
      { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      headers || {}
    ),
  });
}
