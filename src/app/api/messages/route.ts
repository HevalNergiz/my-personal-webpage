import { neon } from "@neondatabase/serverless";
import { after } from "next/server";

/** Most messages accepted per minute, from everyone together */
const PER_MINUTE = 20;

const text = (value: unknown, max: number) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
};

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Emails a new message to NOTIFY_EMAIL. It is already saved, so a failure here is only logged. */
async function notify(name: string, message: string) {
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
          subject: `${name.replace(/\s+/g, " ")} matched with you`,
          text: `${message}\n\n${name}\n\nSent from hevalnergiz.com`,
        }),
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!res.ok) console.error("Could not send the notification", res.status, await res.text());
  } catch (error) {
    console.error("Could not send the notification", error);
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) {
    return fail(403, "Not allowed");
  }

  const body = await request.json().catch(() => null);
  const name = text(body?.name, 80);
  const message = text(body?.message, 1000);
  if (!name || !message) return fail(400, "Name and message are required");

  // A field people never see; only bots fill it in
  if (body.website) return Response.json({ ok: true });

  if (!process.env.DATABASE_URL) return fail(503, "Messages are not set up");

  try {
    const sql = neon(process.env.DATABASE_URL);
    const saved = await sql`
      insert into messages (name, message)
      select ${name}, ${message}
      where (
        select count(*) from messages where created_at > now() - interval '1 minute'
      ) < ${PER_MINUTE}
      returning id
    `;
    if (!saved.length) return fail(429, "Too many messages right now");
    after(() => notify(name, message));
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Could not save message", error);
    return fail(500, "Could not save the message");
  }
}
