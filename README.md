# DevTinder (Next.js)

One Next.js app: pages and API together. Uses the same MongoDB collections as the Express app.

## Run locally

1. Copy `.env.example` to `.env.local` and fill it in.
2. Start Redis: `docker start devtinder-redis`
3. `npm install`, then `npm run dev`

`next dev` cannot upgrade WebSockets, so chat checks for new messages every 3 seconds instead.
For instant delivery, run with the Vercel CLI:

    npm i -g vercel
    vercel link
    vercel dev

## Admin pages

Admins can list, create and edit users at `/admin/users`. No page or API can make someone an admin.
Set the flag by hand on that user's document in the `users` collection (Atlas, Browse Collections),
adding the field as a Boolean, then reload the app:

    isAdmin: true

## Resume upload

Admins can upload a PDF resume on the profile page to fill in the form. It uses Claude on Amazon Bedrock and
needs the four `BEDROCK_` settings from `.env.example`, both locally and in Vercel. Nothing is saved until
**Save Profile**, and the file is not kept. Limits: 4 MB, 10 uploads a day.

## Deploy to Vercel

1. Push this folder to a Git repository and import it in Vercel.
2. Add `DB_CONNECTION_SECRET`, `JWT_SECRET` and `REDIS_URL` (the `rediss://` URL from Upstash)
   in Project Settings, Environment Variables. Do not set `DNS_SERVERS`.
3. Keep Fluid compute enabled (needed for WebSockets).
4. In MongoDB Atlas, Network Access must allow Vercel's IP addresses, which change.
