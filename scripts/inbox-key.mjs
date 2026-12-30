// Makes a new key for the iPhone widget and copies it to the clipboard (macOS).
// Any earlier key stops working. Only its hash is stored.
//   node --env-file=.env.local scripts/inbox-key.mjs
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const key = randomBytes(32).toString("base64url");
const hash = createHash("sha256").update(key).digest("hex");
const sql = neon(process.env.DATABASE_URL);
await sql.transaction([
  sql`delete from inbox_keys`,
  sql`insert into inbox_keys (hash) values (${hash})`,
]);
execFileSync("pbcopy", { input: key });
console.log("New key copied to the clipboard. Paste it into the widget on your iPhone.");
