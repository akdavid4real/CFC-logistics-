# CFC Logistics

Marketing site + shipment tracking + staff dashboard for CFC Logistics Limited (Lagos, Nigeria).
Next.js 16 (App Router), Tailwind 4, custom auth (bcrypt + signed JWT cookie), Supabase-ready data layer.

## Run locally
```bash
npm install
cp .env.example .env.local          # set SESSION_SECRET (openssl rand -base64 48)
ADMIN_EMAIL=you@cfc.com ADMIN_NAME="You" ADMIN_PASSWORD='at-least-10-chars' npm run create-admin
npm run dev
```
Dev data lives in `.data/db.json` (git-ignored). Staff area: `/admin`. Public tracking: `/track`.

## Architecture
- `src/lib/db/repository.ts` is the storage interface; pages never touch a database directly.
- `file-repository.ts` is dev-only. Production needs the Supabase repository (`supabase/README.md`); the app refuses to start in production without it.
- `src/lib/domain/public-view.ts` is the only data the public tracking page can see (no phones, address or sender).
- Every admin page AND server action calls `requireStaff()`.

## Roadmap
1. Supabase repository + deploy (Vercel)
2. Email/WhatsApp notification on status change
3. DHL + FedEx live tracking (`src/lib/carriers`), needs developer API keys
4. Photo/document uploads per shipment (Supabase Storage)
5. Staff management, invoices/payments (Paystack)
