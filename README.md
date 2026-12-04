# MDMS Frontend

Meter Data Management System

## Team 12

- Nikia Bhatia
- Abhirup Dandapat
- Aryan Rajan Patole

## Overview

MDMS is a role-based electricity meter management application with customer, zone administration and enterprise administration workspaces.

Phase 2 extends the Phase 1 interface with real authentication, PostgreSQL persistence, business rules, reports and dynamic analytics.

## Technology Stack

- React
- TypeScript
- Vite
- React Router
- Axios
- React Hook Form
- Recharts
- Google Maps JavaScript API
- Lucide React

The frontend communicates with an independent ASP.NET Core Web API. JSON Server is no longer required.

## Local Setup

Install a Node.js version supported by the project's Vite version and npm.

Ensure the backend is configured and running at `http://localhost:5000`.

Install dependencies:

```powershell
npm ci
```

Create the environment file:

```powershell
Copy-Item .env.example .env
```

Configure the backend API URL and a valid Google Maps API key in `.env`.

Start the application:

```powershell
npm run dev
```

Open http://localhost:5173.

## Workspaces

| Role                     | Entry Route           | Features                                                                        |
| ------------------------ | --------------------- | ------------------------------------------------------------------------------- |
| Customer                 | /user/dashboard       | Meter consumption, bills, PDF downloads and notifications                       |
| Zone administrator       | /zone/dashboard       | Customer and meter management, CSV operations, reports and alerts               |
| Enterprise administrator | /enterprise/dashboard | Network analytics, zone management, user management, Google Maps and audit logs |

## Application Architecture

The application uses feature-based organization, reusable shared components, typed API services and custom React hooks.

Authentication is maintained through React Context and browser storage. Protected routes enforce navigation restrictions, while the backend independently enforces access control.

Tables use server-side pagination, filtering and sorting. Consumption charts are calculated from database readings rather than fixed chart series.

## Demo Accounts

| Role       | Email                   |
| ---------- | ----------------------- |
| Enterprise | enterprise@mdms.example |
| Zone       | zone1@mdms.example      |
| Customer   | customer1@mdms.example  |

Obtain the development passwords from the team or configure them when seeding a fresh backend database.

## Verification

```powershell
npm run build
npm run lint
```

## Environment Variables

`VITE_PHASE2_API_URL` — Backend API address.

`VITE_GOOGLE_MAPS_API_KEY` — Google Maps browser API key.

`VITE_GOOGLE_MAPS_MAP_ID` — Map ID for Advanced Markers.

The Google Maps key must have appropriate website and API restrictions. Actual environment values must not be committed.

## Demo Data

The backend provides synthetic historical electricity consumption readings. Select November 2026 when demonstrating historical map consumption if the current month has no readings.

## Backend Repository

https://github.com/abhirupdandapat-esyasoft/MDMS-Backend.git
