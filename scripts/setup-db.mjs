// Creates the table for messages sent from the site. Safe to run again.
//   node --env-file=.env.local scripts/setup-db.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
await sql`
  create table if not exists messages (
    id bigint generated always as identity primary key,
    name text not null check (char_length(name) between 1 and 80),
    message text not null check (char_length(message) between 1 and 1000),
    created_at timestamptz not null default now()
  )
`;
const [{ count }] = await sql`select count(*)::int as count from messages`;
console.log(`messages table ready, ${count} rows`);
