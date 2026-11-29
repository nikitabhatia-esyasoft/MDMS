# MDMS

MDMS is a React and TypeScript demo for an electricity provider. It has three workspaces backed by JSON Server.

## Run locally

1. Install dependencies with `npm ci`.
2. Start JSON Server with `npm run server` in one terminal.
3. Start Vite with `npm run dev` in another terminal and open its local URL.
4. On the login screen, choose Customer, Zone admin, or Enterprise under **Open a demo workspace**.

Set `VITE_API_URL` in `.env.local` if JSON Server runs somewhere other than `http://localhost:3000`.

## Demo walkthrough

- **Customer** — Switch meters, compare electricity usage, filter bills and notifications, and print a bill.
- **Zone admin** — Review zone metrics, search meters and customers, generate a report, and validate meter and threshold forms.
- **Enterprise** — Compare zones, open zone details, filter meters and users, inspect alerts and audit logs, and validate organisation settings.
- **Shared** — Try the desktop and mobile sidebar, switch the theme, and open the profile, security, and notification tabs.

This is the Phase 1 read-only demo. Forms validate locally, and the demo role selector loads seeded accounts.

## Checks and seed data

- `npm run build` builds the production app and checks TypeScript.
- `npm run lint` runs ESLint.
- `npm run generate-db` regenerates and replaces `db.json` with the deterministic sample dataset. Historical usage comes from that dataset.
