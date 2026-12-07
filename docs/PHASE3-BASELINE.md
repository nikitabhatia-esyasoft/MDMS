# MDMS Phase 3 React Baseline

## Architecture

- React
- TypeScript
- Vite
- React Router
- Axios
- Recharts
- React Hook Form
- i18next

## Existing Features

- Customer portal
- Zone administrator portal
- Enterprise administrator portal
- JWT authentication
- Session monitoring
- Notifications
- Meter management
- Consumption analytics
- Reports and maps

## Phase 3 Planned Features

- Real tariff-based billing
- Razorpay Test Mode checkout
- Payment history and receipts
- SignalR real-time updates
- Automatic alerts
- Bill forecasting
- Electricity budgets
- Financial analytics
- Automated tests

## Verification

Run from the repository root:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\verify-frontend.ps1
```

## Development Rules

- Reuse existing shared components.
- Preserve existing authentication behavior.
- Keep API secrets on the backend.
- Use backend-calculated financial amounts.
- Avoid unnecessary re-renders.
- Preserve role-based data access.
- Keep the application responsive.

## Verification Status

Record local build, lint and regression test results
before beginning Phase 3 implementation.
