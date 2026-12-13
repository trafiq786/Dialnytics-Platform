# Dialnytics — Smart Cloud Dialer

Multi-tenant browser dialer SaaS: **React + Vite + TypeScript + Tailwind**, **Supabase**
(auth + Postgres + RLS + realtime), **Netlify Functions** (serverless), **JsSIP + ConnexCS**
(browser calling), **Twilio** (numbers + SMS), **Stripe** (billing).

Roles: `super_admin`, `sub_admin` (admin), `reseller`, `customer_owner`, `agent`.

---

## 1. Deploy (GitHub → Netlify, recommended)

1. Create a new **GitHub repo** and push these files (or upload the ZIP contents).
2. In **Netlify → Add new site → Import from Git**, pick the repo.
   Build command `npm run build`, publish dir `dist`, functions dir `netlify/functions`
   (already set in `netlify.toml`).
3. Add the environment variables below (**Site configuration → Environment variables**).
4. Deploy. Every `git push` auto-builds — this uses normal Netlify build minutes, **not** AI credits.

> Drag-and-drop deploy of the raw source will **not** work — this app must be built.
> Use Git import (above) or `netlify deploy --build --prod` from the Netlify CLI.

## 2. Environment variables

Frontend (build-time, safe):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`  (the Supabase **publishable**/anon key)

Server only (Functions; never exposed):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`  (the Supabase **secret**/service-role key)
- `SIP_WSS`  e.g. `wss://yourdomain.sip.direct:443/ws`
- `SIP_DOMAIN`  e.g. `yourdomain.sip.direct`
- `CONNEXCS_API_TOKEN`
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`
- `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` (optional, for billing)

See `.env.example`.

## 3. Database

Open **Supabase → SQL Editor** and run **`supabase/migrations/0001_init.sql`** (idempotent).
Then create your admin:
1. **Authentication → Users → Add user** (your email + password, tick *Auto Confirm User*).
2. Run (with your email):
   ```sql
   insert into public.profiles (id, role, full_name, email)
   select id, 'super_admin', 'Your Name', email from auth.users
   where email = 'you@yourcompany.com'
   on conflict (id) do update set role = 'super_admin';
   ```

## 4. Telephony setup

- **Agent SIP:** in the app (admin or customer owner), open an agent → **Set SIP** and enter the
  SIP username + password that match that agent's SIP user in **ConnexCS**, plus their Twilio
  caller ID. Passwords are stored in `agent_sip_secrets` (service-role only).
- **ConnexCS:** allow each agent's Twilio number as an outbound CLI (prevents the 405 CLI
  restriction), and route inbound DIDs to the agents' SIP users.
- **Inbound via Twilio:** point each Twilio number's Voice webhook at `/api/twilio-voice`.

## 5. Local dev

```bash
npm install
cp .env.example .env    # fill in values
npm run dev
```

## Project map
- `src/lib/` — supabase client, auth, JsSIP engine (`sip.ts`), dialer state (`dialer.tsx`)
- `src/components/` — Shell, DialerDock, AIAssist, IncomingCall, NumbersView, ui
- `src/pages/` — auth / admin / reseller / customer / agent screens
- `netlify/functions/` — telephony-config, sip-credentials, assign-number, twilio-numbers,
  sms, call-recording, signup, customer-owner, agents, stripe-*, twilio-voice
- `supabase/migrations/0001_init.sql` — full schema + RLS
