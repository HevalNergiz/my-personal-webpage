import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const answer = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The latest messages and visits, for the iPhone widget (scripts/inbox-widget.js) */
export async function GET(request: Request) {
  const key = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!key) return answer({ error: "Not allowed" }, 401);
  if (!process.env.DATABASE_URL) return answer({ error: "Messages are not set up" }, 503);

  try {
    const sql = neon(process.env.DATABASE_URL);
    const hash = createHash("sha256").update(key).digest("hex");
    const [allowed] = await sql`select 1 from inbox_keys where hash = ${hash}`;
    if (!allowed) return answer({ error: "Not allowed" }, 401);
    const [messages, visits] = await sql.transaction([
      sql`
        select id::int as id, name, message, created_at as at, visit_id as visit
        from messages order by id desc limit 50
      `,
      // The latest visits, plus those the messages above were written in
      sql`
        select
          v.id, v.started_at as at, v.seconds, v.referrer, v.landing, v.country, v.region, v.city,
          v.device, v.os, v.browser, v.screen, v.language, v.timezone,
          (select count(*)::int from visits o
            where o.visitor_id = v.visitor_id and o.started_at <= v.started_at) as nth,
          (select name from messages m join visits o on o.id = m.visit_id
            where o.visitor_id = v.visitor_id and m.name is not null
            order by m.id desc limit 1) as name,
          coalesce((
            select json_agg(json_build_object('at', e.at, 'name', e.name, 'detail', e.detail) order by e.at)
            from (select * from visit_events where visit_id = v.id order by id limit 100) e
          ), '[]') as events
        from visits v
        where v.id in (select id from visits order by started_at desc limit 60)
          or v.id in (select visit_id from messages order by id desc limit 50)
        order by v.started_at desc
      `,
    ]);
    return answer({ messages, visits });
  } catch (error) {
    console.error("Could not read messages", error);
    return answer({ error: "Could not read messages" }, 500);
  }
}
