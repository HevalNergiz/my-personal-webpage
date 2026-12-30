import { neon } from "@neondatabase/serverless";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|monitor/i;
/** Most new visits accepted per minute, and most actions kept per visit */
const PER_MINUTE = 120;
const PER_VISIT = 500;

const short = (value: unknown, max = 120) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null;

const first = (ua: string, table: [RegExp, string][]) =>
  table.find(([pattern]) => pattern.test(ua))?.[1] ?? null;

const readAgent = (ua: string) => ({
  device: first(ua, [
    [/iPhone/, "iPhone"],
    [/iPad/, "iPad"],
    [/Android.*Mobile/, "Android phone"],
    [/Android/, "Android tablet"],
    [/Macintosh/, "Mac"],
    [/Windows/, "Windows PC"],
    [/CrOS/, "Chromebook"],
    [/Linux/, "Linux PC"],
  ]),
  os: first(ua, [
    [/iPhone|iPad/, `iOS ${ua.match(/OS (\d+[_\d]*)/)?.[1].replace(/_/g, ".") ?? ""}`.trim()],
    [/Android/, `Android ${ua.match(/Android (\d+)/)?.[1] ?? ""}`.trim()],
    [/Macintosh/, "macOS"],
    [/Windows/, "Windows"],
    [/CrOS/, "ChromeOS"],
    [/Linux/, "Linux"],
  ]),
  browser: first(ua, [
    [/Instagram/, "Instagram"],
    [/LinkedInApp/, "LinkedIn"],
    [/FBAN|FBAV/, "Facebook"],
    [/Edg/, "Edge"],
    [/OPR|Opera/, "Opera"],
    [/SamsungBrowser/, "Samsung Internet"],
    [/Firefox|FxiOS/, "Firefox"],
    [/Chrome|CriOS/, "Chrome"],
    [/Safari/, "Safari"],
  ]),
});

const decode = (value: string | null) => {
  try {
    return value && decodeURIComponent(value);
  } catch {
    return value;
  }
};

export async function POST(request: Request) {
  const { headers } = request;
  const origin = headers.get("origin");
  const done = (status = 204) => new Response(null, { status });
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== headers.get("host")) {
    return done(403);
  }
  const ua = headers.get("user-agent") ?? "";
  if (BOT.test(ua) || !process.env.DATABASE_URL) return done();

  const body = await request.json().catch(() => null);
  const id = short(body?.visit, 36);
  const visitor = short(body?.visitor, 36);
  if (!id || !visitor || !UUID.test(id) || !UUID.test(visitor)) return done(400);
  const seconds = Math.min(Math.max(Math.round(Number(body.seconds)) || 0, 0), 86_400);

  try {
    const sql = neon(process.env.DATABASE_URL);
    if (body.info && typeof body.info === "object") {
      const { info } = body;
      const agent = readAgent(ua);
      await sql`
        insert into visits (
          id, visitor_id, referrer, landing, country, region, city,
          device, os, browser, screen, language, timezone
        )
        select
          ${id}, ${visitor}, ${short(info.referrer, 300)}, ${short(info.landing, 300)},
          ${headers.get("x-vercel-ip-country")}, ${headers.get("x-vercel-ip-country-region")},
          ${decode(headers.get("x-vercel-ip-city"))},
          ${short(info.model, 60) ?? agent.device}, ${agent.os}, ${agent.browser},
          ${short(info.screen, 20)}, ${short(info.language, 20)}, ${short(info.timezone, 60)}
        where (
          select count(*) from visits where started_at > now() - interval '1 minute'
        ) < ${PER_MINUTE}
        on conflict (id) do nothing
      `;
    }

    const events = (Array.isArray(body.events) ? body.events.slice(0, 50) : []).flatMap(
      (event: { name?: unknown; detail?: unknown; ago?: unknown } | null) => {
        const name = short(event?.name, 20);
        if (!name) return [];
        const ago = Math.min(Math.max(Number(event?.ago) || 0, 0), 3_600_000);
        return [{ name, detail: short(event?.detail), ago }];
      }
    );
    await sql.transaction([
      sql`update visits set seconds = seconds + ${seconds} where id = ${id} and visitor_id = ${visitor}`,
      sql`
        insert into visit_events (visit_id, at, name, detail)
        select ${id}, now() - e.ago * interval '1 millisecond', e.name, e.detail
        from json_to_recordset(${JSON.stringify(events)}::json)
          as e(name text, detail text, ago double precision)
        where exists (select 1 from visits where id = ${id} and visitor_id = ${visitor})
          and (select count(*) from visit_events where visit_id = ${id}) < ${PER_VISIT}
      `,
    ]);
    return done();
  } catch (error) {
    console.error("Could not save visit", error);
    return done(500);
  }
}
