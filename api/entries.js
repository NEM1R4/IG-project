import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();
const ADMIN_PASS = "mypass123";

export default async function handler(req, res) {
  if (!redis) {
    return res.status(500).json({ error: "Redis not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel." });
  }

  if (req.query.pass !== ADMIN_PASS)
    return res.status(401).json({ error: "bad pass" });

  if (req.method === "DELETE") {
    const id = req.params.id;
    const entries = (await redis.get("entries")) || [];
    if (id) {
      await redis.set("entries", JSON.stringify(entries.filter(e => e.id !== Number(id))));
    } else {
      await redis.set("entries", JSON.stringify([]));
    }
    return res.json({ ok: true });
  }

  // GET
  res.json((await redis.get("entries")) || []);
}