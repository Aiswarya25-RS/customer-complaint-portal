# Customer Complaint Portal

A small L&T-inspired demonstration application. Customers can submit complaints, receive a reference number, and track the complaint status. The app includes sample records and uses in-memory storage, so new complaints reset when the server restarts.

> This is a learning/demo project and is not an official Larsen & Toubro application.

## Requirements
- Node.js 20 or later
- VS Code (recommended)

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000.

For automatic restart during development:

```bash
npm run dev
```

## Test

```bash
npm run check
npm test
```

## Main features
- Submit a complaint with customer details and category.
- Receive a complaint reference number such as `LNT-1003`.
- Track a complaint by reference number.
- View recent complaints and summary counts.
- Validate required fields and email format on the API.

## CI/CD workflow
The workflow is `.github/workflows/ci-cd.yml` and has three jobs:

1. **CI**: checks out code, installs Node.js/dependencies, and checks JavaScript syntax.
2. **Verification**: runs after CI succeeds and executes API tests.
3. **CD**: runs only for pushes to `main`, after both previous jobs succeed. It uses the GitHub `production` environment, where an environment reviewer can be required. It triggers a Render deploy hook when `RENDER_DEPLOY_HOOK_URL` is configured as a repository Actions secret.

If CI or Verification fails, the `needs` dependency prevents CD from running. Configure the `production` environment under GitHub repository Settings → Environments and add required reviewers for a manual approval gate. Add `RENDER_DEPLOY_HOOK_URL` under Settings → Secrets and variables → Actions to enable the Render deployment trigger.

## Suggested branch flow

`feature/*` → pull request into `dev` → pull request into `test` → pull request into `main` → production approval → deployment.

Use branch protection rules to require pull requests and successful CI/Verification checks before merging. Keep production changes restricted to reviewed pull requests.

## Important demo limitation
The app stores complaints in memory, not a persistent database. For a real production system, add a database, authentication, authorization, audit logging, privacy controls, and operational monitoring.
