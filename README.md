# MDMS

Meter Data Management System (MDMS) is a Phase 1 web app for an electricity provider. It uses React, TypeScript, Vite, React Router, Axios, Recharts, and JSON Server.

## Run locally

Install Node.js 20.19+ on the 20.x line, or 22.12 or later, and use npm to install the locked dependencies.

1. Install dependencies with `npm ci`.
2. Run `npm run server` in one terminal to serve the demo API on port 3000.
3. Run `npm run dev` in another terminal and open the URL printed by Vite.
4. Under **Demo workspaces** on the login page, choose **Customer workspace**, **Zone administration**, or **Enterprise administration**.

The API defaults to `http://localhost:3000`. If you run JSON Server at a different address, add `VITE_API_URL` to `.env.local` and restart Vite.

## Workspaces

| Workspace                 | Entry route             | What you can do                                                                                                                                       |
| ------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Customer                  | `/user/dashboard`       | Switch meters, compare usage by date, browse and print bills, and filter unread notifications.                                                        |
| Zone administration       | `/zone/dashboard`       | Review zone metrics, search meters and customers, generate usage reports, resolve open alerts, and validate meter and threshold forms.                |
| Enterprise administration | `/enterprise/dashboard` | Compare consumption across zones, inspect zones and meters, review users and roles, filter alerts and audit logs, and validate organisation settings. |

All workspaces share the responsive sidebar, light and dark themes, and the profile page at `/profile`. The header badge counts unread notifications for customers and open alerts for administrators.

The demo uses seeded accounts. Zone and Enterprise administrators can resolve open alerts, which saves the status in JSON Server. Sign-in and password recovery are demonstration flows. Management and settings forms validate input locally.

## Demo walkthrough

1. **Customer.** Open the dashboard and switch meters. In **Meter Data**, change the ending date and compare the chart with the readings table. Open a bill to try printing, then switch the notifications page to **Unread**.
2. **Zone administration.** Compare the dashboard's usage with the historical monthly average. Search for a meter, open its details, and generate a usage report for that meter. Try the **Add meter** form and the threshold settings.
3. **Enterprise administration.** Review the consumption breakdown across zones, then open a zone and switch between its **Meters** and **Customers** tabs. Try the account-status year selector, the report period filter, and the audit log filters.

## Route reference

| Area                       | Routes relative to the prefix                                                                                    |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Customer (`/user`)         | `/dashboard`, `/bills`, `/bills/:billId`, `/meter-data`, `/alerts`                                               |
| Zone (`/zone`)             | `/dashboard`, `/meters`, `/meters/:meterId`, `/users`, `/reports`, `/alerts`, `/settings`                        |
| Enterprise (`/enterprise`) | `/dashboard`, `/zones`, `/zones/:zoneId`, `/meters`, `/users`, `/reports`, `/alerts`, `/audit-logs`, `/settings` |
| Shared (no prefix)         | `/login`, `/forgot-password`, `/reset-password/:token`, `/profile`, `/maintenance`, `/access-denied`             |

For example, `/enterprise/zones/ZONE-001` opens the Mangalore zone. The profile tabs can be opened with `?tab=profile`, `?tab=security`, or `?tab=notifications`. Unknown URLs show the not-found screen.

## Folder structure

```text
MDMS/
|-- db.json                    # Sample API data served by JSON Server
|-- scripts/
|   `-- generate-db.mjs         # Deterministic sample data generator
|-- public/                    # Static public assets
`-- src/
    |-- main.tsx               # App entry point and shared providers
    |-- app/
    |   `-- routes.tsx         # Router configuration and lazy-loaded screens
    |-- assets/                # Assets imported by the app
    |-- features/
    |   |-- auth/              # Demo sign-in and password recovery
    |   |-- end-user/          # Customer dashboard, billing, readings, alerts
    |   |-- zone/              # Zone operations, reporting, settings
    |   `-- enterprise/        # Cross-zone operations, reporting, audit logs
    |-- services/              # Shared Axios client and API query helpers
    `-- shared/
        |-- components/        # Reusable tables, charts, forms, and dialogs
        |-- layout/            # App shell, header, sidebar, notification bell
        |-- pages/             # Shared profile and utility pages
        |-- profile/           # Profile forms and services
        |-- routes/            # Sidebar menu configuration by role
        |-- hooks/             # Shared data-fetching and UI hooks
        |-- theme/             # Theme styling and persistence
        |-- toast/             # Toast notifications
        |-- types/             # Shared API, domain, and table types
        `-- utils/             # Date ranges, formatting, and navigation helpers
```

Feature folders keep their screens, components, and API services close to the workflows that use them.

## How the app is organised

- [App routes](src/app/routes.tsx) define the URLs and lazy-load screens. [Menu configuration](src/shared/routes/menuConfig.ts) defines the sidebar links each role sees.
- The [app layout](src/shared/layout/AppLayout.tsx) renders the shared header and sidebar around the active screen. The [notification bell](src/shared/layout/NotificationBell.tsx) reads unread notifications or open alerts for the current role.
- Screens call feature services through [useFetch](src/shared/hooks/useFetch.ts). The hook exposes loading, data, and error states and aborts in-flight requests when the screen or query changes.
- Feature services use the [Axios client](src/services/http.ts) and [query helpers](src/services/api.ts). List endpoints receive filters, sort keys, and pagination parameters. Shared table columns use an `accessor` for plain fields or `render` for formatted cells.
- Charts use Recharts. The dashboards read prepared series from `chartSeries` by scope and range. The customer's detailed usage chart reads `billDays` for the selected dates and the comparable previous period.

## Checks and sample data

| Command               | Purpose                                                       |
| --------------------- | ------------------------------------------------------------- |
| `npm run lint`        | Run ESLint.                                                   |
| `npm run build`       | Check TypeScript and build the production app into `dist/`.   |
| `npm run preview`     | Serve the production build locally. Keep JSON Server running. |
| `npm run generate-db` | Replace `db.json` with the deterministic sample dataset.      |

The dataset includes zones, users, meters, bills, daily readings, chart series, notifications, alerts, audit logs, and settings. Charts and reports use the historical periods in the seed data.

| Collection                             | Used for                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------- |
| `zones`, `users`, `meters`             | Workspace identities, zone membership, and meter ownership.                 |
| `bills`, `billDays`                    | Billing history, print details, daily readings, and historical comparisons. |
| `chartSeries`, `userStatusHistory`     | Prepared usage series and Enterprise account-status snapshots.              |
| `notifications`, `alerts`, `auditLogs` | Customer inbox, operational alerts, and Enterprise activity records.        |
| `settings`                             | Profile preferences and zone and Enterprise configuration.                  |

## Troubleshooting

- **Pages open but data fails to load.** Check that `npm run server` is running and open `http://localhost:3000/zones` to confirm the API responds. If you changed the API address, check `VITE_API_URL` and restart Vite.
- **A chart has no readings.** Choose a date within the seeded history. Meter Data initially uses the latest reading available for the selected meter.
- **Refreshing a nested route fails after deployment.** Configure the web host to serve `index.html` for app routes so React Router can resolve the URL.

## Phase 2 Authentication

The MDMS frontend communicates with the independent
MDMS-Backend ASP.NET Core repository.

Frontend:
http://localhost:5173

Backend:
http://localhost:5000/api

Configure VITE_PHASE2_API_URL in the frontend .env file.

Start the backend before starting the frontend.

Run npm ci followed by npm run dev.

JSON Server is no longer used for runtime requests.

Authentication uses JWT Bearer tokens and React Context.

Remember me stores credentials in LocalStorage.
Normal login stores credentials in SessionStorage.

The session is verified through GET /api/auth/me
when the application reloads.

ProtectedRoute requires authentication.
RoleGuard restricts role-specific routes.

The backend enforces zone and customer data isolation.

Logout removes the stored credentials.

Password recovery, write operations and calculated
consumption analytics are integrated in later chunks.

Chunk 08: React Authentication and Backend Integration.

## Password Recovery

The frontend provides real forgot-password and reset-password
pages connected to the ASP.NET Core backend.

Routes:

- /forgot-password
- /reset-password/:token

Forms use React Hook Form and display validation,
loading states and backend errors.

After a successful password reset, the existing
authentication session is cleared and the user is
redirected to Login.

No SMTP credentials or password-reset tokens are
stored in frontend storage.
