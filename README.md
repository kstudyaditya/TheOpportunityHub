# Opportunity Hub

A free, community-focused website for local jobs, internships, and volunteering in Palatine. Businesses submit openings for admin review; students can apply to approved listings and track their applications.

## Local setup

1. Install Node.js and start MongoDB.
2. Copy `.env.example` to `.env.local` and set `ADMIN_EMAIL` plus a unique `ADMIN_PASSWORD` of at least 12 characters.
3. Install dependencies and start the app:

   ```powershell
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

The app uses `mongodb://127.0.0.1:27017` and the `opportunity_hub` database by default. Set `MONGODB_URI` and `MONGODB_DATABASE` to use another database. On its first database request the app creates collections and indexes, and seeds preview listings and community members if those collections are empty.

## Accounts and review

- Students can register at `/register/student`, browse approved listings, apply, and review their applications at `/student`.
- Businesses can register at `/register/company`, submit openings for review, and view applications to their approved listings at `/company`.
- The administrator signs in at `/login/admin` using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables. Admins approve/pause/remove listings and view all applications.
- New business listings remain pending until an administrator publishes them. Only active listings are returned to the public listings and application form.
- Shadow-day submissions must include business-hour schedule details. Student applications to shadow days require parent/guardian consent.
- Passwords are stored as salted scrypt hashes. Sessions use random, server-stored tokens in HTTP-only cookies and expire after seven days.

## Deploying to Vercel

Use a production MongoDB service reachable from Vercel (for example MongoDB Atlas) and set these project environment variables in Vercel:

- `MONGODB_URI`
- `MONGODB_DATABASE`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` (at least 12 characters; keep it private)

Then link the repository to the Vercel project and deploy. Never commit `.env.local` or production credentials.

## Verify and build

```powershell
npm run lint
npm run build
```
