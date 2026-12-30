import { neon } from "@neondatabase/serverless";
import { after } from "next/server";

/** Most messages accepted per minute, from everyone together */
const PER_MINUTE = 20;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const text = (value: unknown, max: number) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
};

const fail = (status: number, error: string) => Response.json({ error }, { status });

const sameOrigin = (request: Request) => {
  const origin = request.headers.get("origin");
  return !!origin && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
};

/** Emails a new message to NOTIFY_EMAIL. It is already saved, so a failure here is only logged. */
async function notify(message: string) {
  const { AGENTMAIL_API_KEY: key, NOTIFY_EMAIL: to, NOTIFY_INBOX: inbox } = process.env;
  if (!key || !to || !inbox) return;
  try {
    const res = await fetch(
      `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inbox)}/messages/send`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          to: [to],
          subject: "Someone matched with you",
          text: `${message}\n\nSent from hevalnergiz.com`,
        }),
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!res.ok) console.error("Could not send the notification", res.status, await res.text());
  } catch (error) {
    console.error("Could not send the notification", error);
  }
}

/** Saves a message straight away. The key that comes back lets its writer sign it afterwards. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Not allowed");

  const body = await request.json().catch(() => null);
  const message = text(body?.message, 1000);
  if (!message) return fail(400, "A message is required");

  const visit = text(body?.visit, 36);
  const visitId = visit && UUID.test(visit) ? visit : null;

  // A field people never see; only bots fill it in
  if (body.website) return Response.json({ key: crypto.randomUUID() }, { status: 201 });

  if (!process.env.DATABASE_URL) return fail(503, "Messages are not set up");

  try {
    const sql = neon(process.env.DATABASE_URL);
    const [saved] = await sql`
      insert into messages (message, visit_id)
      select ${message}, ${visitId}::uuid
      where (
        select count(*) from messages where created_at > now() - interval '1 minute'
      ) < ${PER_MINUTE}
      returning sign_key
    `;
    if (!saved) return fail(429, "Too many messages right now");
    after(() => notify(message));
    return Response.json({ key: saved.sign_key }, { status: 201 });
  } catch (error) {
    console.error("Could not save message", error);
    return fail(500, "Could not save the message");
  }
}

/** Puts a name on a message that was just sent: once, and within the hour */
export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Not allowed");

  const body = await request.json().catch(() => null);
  const name = text(body?.name, 80);
  const key = text(body?.key, 36);
  if (!name || !key || !UUID.test(key)) return fail(400, "A name and a key are required");
  if (!process.env.DATABASE_URL) return fail(503, "Messages are not set up");

  try {
    const sql = neon(process.env.DATABASE_URL);
    const [signed] = await sql`
      update messages set name = ${name}
      where sign_key = ${key} and name is null and created_at > now() - interval '1 hour'
      returning id
    `;
    return signed ? Response.json({ ok: true }) : fail(404, "No message to sign");
  } catch (error) {
    console.error("Could not sign message", error);
    return fail(500, "Could not save the name");
  }
}
