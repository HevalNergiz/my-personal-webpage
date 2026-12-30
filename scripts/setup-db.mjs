// Creates or updates the tables for messages sent from the site. Safe to run again.
//   node --env-file=.env.local scripts/setup-db.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
await sql`
  create table if not exists messages (
    id bigint generated always as identity primary key,
    name text check (char_length(name) between 1 and 80),
    message text not null check (char_length(message) between 1 and 1000),
    created_at timestamptz not null default now()
  )
`;
// A message is saved before its writer is asked for a name; sign_key lets only them add it
await sql`alter table messages alter column name drop not null`;
await sql`
  alter table messages add column if not exists sign_key uuid not null unique default gen_random_uuid()
`;
// What a visitor did: one row per visit, one per action. visitor_id stays the same across visits.
await sql`
  create table if not exists visits (
    id uuid primary key,
    visitor_id uuid not null,
    started_at timestamptz not null default now(),
    seconds int not null default 0,
    referrer text,
    landing text,
    country text,
    region text,
    city text,
    device text,
    os text,
    browser text,
    screen text,
    language text,
    timezone text
  )
`;
await sql`create index if not exists visits_started_at on visits (started_at desc)`;
await sql`create index if not exists visits_visitor on visits (visitor_id)`;
await sql`
  create table if not exists visit_events (
    id bigint generated always as identity primary key,
    visit_id uuid not null references visits (id) on delete cascade,
    at timestamptz not null default now(),
    name text not null,
    detail text
  )
`;
await sql`create index if not exists visit_events_visit on visit_events (visit_id, id)`;
await sql`alter table messages add column if not exists visit_id uuid`;
// SHA-256 of the key the iPhone widget reads messages with; see scripts/inbox-key.mjs
await sql`create table if not exists inbox_keys (hash text primary key)`;

const [{ count }] = await sql`select count(*)::int as count from messages`;
console.log(`messages table ready, ${count} rows`);
