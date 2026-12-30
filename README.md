# hevalnergiz.com

Personal site of Heval Nergiz. Next.js (App Router), Tailwind CSS, Motion and Three.js, deployed on Vercel.

```bash
npm install
npm run dev
```

Messages sent from the site are stored in the `messages` table of a Neon Postgres database.
Get `DATABASE_URL` with `vercel env pull .env.local`, then create the table once:

```bash
node --env-file=.env.local scripts/setup-db.mjs
```
