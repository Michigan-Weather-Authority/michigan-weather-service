# Contributing to MIWeather

Thank you for your interest in contributing to **MIWeather** (`michigan-weather-service`)! Because this repository powers live weather intelligence and public safety alerts for Michigan communities, all contributions follow a strict pre-approval and review workflow.

---

## Step 1: Request Pre-Approval Before Contributing

You **must** request and receive approval before making edits, opening pull requests, or submitting code changes.

1. Send an email to **`greenhenry441@gmail.com`** with the subject line:  
   `MIWeather Contribution Request – [Your GitHub Username]`
2. Include in your email:
   * Your GitHub username and profile link.
   * A brief summary of what you want to build, fix, or improve.
   * Which area of the app your changes affect (e.g., Role-Driven Dashboards, Great Lakes Marine Hub, Snow Day Calculator, Alert Map, or UI/Themes).
3. Wait for a direct reply confirming you are approved to contribute before starting work.

---

## Step 2: Review & Pull Request Process

Every single time you make an edit—even after you have been approved as a contributor—your changes **must** go through a formal review process:

1. **Open an Issue First:** Before writing code, open a GitHub Issue outlining the specific change or bug fix so it can be tracked and scoped.
2. **Fork & Branch:** Fork the repository and create a new feature or fix branch off `main` (e.g., `fix/snow-day-zip-lookup` or `feat/marine-buoy-card`). Do not push directly to `main`.
3. **Submit a Pull Request (PR):** Once your edits are ready, open a Pull Request targeting `main` and link your corresponding Issue (e.g., `Closes #12`).
4. **Mandatory Owner Approval:** Every PR must be reviewed and explicitly approved by the repository owner before it can be merged and deployed to `miweatherapp.lovable.app`. Unapproved PRs will not be merged.

---

## Development & Code Standards

When preparing your PR, please follow the project's existing stack and conventions:

* **Framework & Language:** TanStack Start v1 (React 19, TypeScript, Vite 7) and Tailwind CSS v4.
* **Formatting & Linting:** Run Prettier and ESLint (`npm run lint` / `bun run lint`) to match `.prettierrc` and `eslint.config.js` before submitting.
* **Security & Secrets:** Never commit `.env` files, API keys (Google Gemini, Supabase, etc.), or bypass Row Level Security (RLS) or role-gating (`/command`, `/management`).
* **Lovable Sync:** Remember that `main` automatically deploys to Lovable production—keep PRs focused, clean, and thoroughly tested locally before requesting review.

---

## Code of Conduct

All contributors must adhere to our [Code of Conduct](CODE_OF_CONDUCT.md) across email communications, GitHub Issues, and Pull Requests.
