// تخزين الجلسات على Vercel: Upstash Redis (REST) لو متظبط، وإلا ذاكرة مؤقتة.

const memory = new Map();
const TTL_SECONDS = 7200;

function rest(env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function kvGet(env, key) {
  const cfg = rest(env);
  if (!cfg) return null;
  const res = await fetch(`${cfg.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.result == null ? null : String(data.result);
}

async function kvSet(env, key, value) {
  const cfg = rest(env);
  if (!cfg) return false;
  const res = await fetch(`${cfg.url}/set/${encodeURIComponent(key)}/ex/${TTL_SECONDS}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "content-type": "text/plain" },
    body: value,
  });
  return res.ok;
}

async function kvDel(env, key) {
  const cfg = rest(env);
  if (!cfg) return;
  await fetch(`${cfg.url}/del/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}` },
  });
}

export async function getSession(env, key) {
  const empty = { attempts: 0, turns: [], hits: [] };
  try {
    const raw = await kvGet(env, key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        attempts: Number(parsed.attempts || 0),
        turns: Array.isArray(parsed.turns) ? parsed.turns : [],
        hits: Array.isArray(parsed.hits) ? parsed.hits : [],
      };
    }
    if (rest(env)) return empty;
  } catch {
    // كمّل بالذاكرة
  }
  const cached = memory.get(key);
  if (!cached) return empty;
  if (Date.now() - cached.at > TTL_SECONDS * 1000) {
    memory.delete(key);
    return empty;
  }
  return cached.session;
}

export async function saveSession(env, key, session) {
  const payload = {
    attempts: session.attempts,
    turns: (session.turns || []).slice(-8),
    hits: (session.hits || []).slice(-40),
  };
  const body = JSON.stringify(payload);
  try {
    const saved = await kvSet(env, key, body);
    if (saved) return;
  } catch {
    // كمّل بالذاكرة
  }
  memory.set(key, { session: payload, at: Date.now() });
}

export async function resetSession(env, key) {
  try {
    await kvDel(env, key);
  } catch {
    // تجاهل
  }
  memory.delete(key);
}

export function rateLimitCheck(session, maxRequests, windowSeconds) {
  const now = Date.now();
  const cutoff = now - windowSeconds * 1000;
  session.hits = (session.hits || []).filter((t) => t > cutoff);
  if (session.hits.length >= maxRequests) {
    const wait = (session.hits[0] + windowSeconds * 1000 - now) / 1000;
    return Math.max(1, wait);
  }
  session.hits.push(now);
  return 0;
}

export function randomId() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
