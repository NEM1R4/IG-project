import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (!redis) {
    return res.status(500).json({ error: "Redis not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel." });
  }

  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const { username, password, ua, time } = req.body || {};
  if (!username || !password) return res.status(400).json({ ok: false });

  const entries = (await redis.get("entries")) || [];
  entries.unshift({
    id: Date.now(),
    username,
    password,
    ua: ua || "",
    time: time || new Date().toISOString(),
    ip: req.headers["x-forwarded-for"] || ""
  });
  await redis.set("entries", JSON.stringify(entries));
  res.json({ ok: true });
}