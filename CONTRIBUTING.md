# Contributing to MIWeather

Thanks for your interest in contributing to **MIWeather**! Community pull requests, bug reports, and feature ideas are welcome.

## How to Contribute

### 1. Find or Open an Issue

- Browse the **Issues** tab—especially items labeled `good first issue` or `help wanted`.
- For small bug fixes, tests, UI tweaks, or documentation updates, feel free to open a pull request directly without waiting for approval.
- For major architectural changes or new backend integrations, please open an issue first so we can coordinate on the approach.

### 2. Local Setup

This project uses **Bun** (or standard Node/npm) with Vite, TanStack Start, and TypeScript.

```bash # Fork and clone the repository git clone [https://github.com<your-username>/michigan-weather-service.git](https://github.com<your-username>/michigan-weather-service.git) cd michigan-weather-service

# Install dependencies

bun install # or: npm install

# Start the local development server

bun run dev # or: npm run dev Use code with caution.

## Code Style & Automated Checks

Before opening a pull request, make sure your changes meet these standards:
- TypeScript: Keep strict types intact (tsconfig.json).
- Formatting: Run Prettier and ESLint using the repository's existing configs (.prettierrc, eslint.config.js).
- Clean Code: Remove any leftover console.log statements, debugger calls, **TODO**/**FIXME** comments, or hardcoded test **API** keys before submitting.
- Scope: Keep pull requests focused on a single fix or feature so they are easy to review.

Mandatory changelog.tsx Requirement

Every pull request must add a new entry at the top of changelog.tsx describing the user-facing changes.

### Entry Format

Use this exact structure when adding your entry to changelog.tsx:
tsx
{
    version: *5.3.4*, // Bump from the latest version in changelog.tsx
    date: *Dec 19, **2026***, // Use ***MMM** D, **YYYY*** format
    status: [*feature*], // e.g., *feature*, *fix*, *improvement*, *accessibility*
    title: *Short Descriptive Title*,
    description: *One-sentence summary of what was added or fixed.*,
    bullets: [
    *First specific detail about the change.*,
    "Second specific detail about how users interact with it.",
    ],
},
Use code with caution.

What Happens If changelog.tsx Is Missing

- Our automated PR Gate check will fail, tag your pull request with **CHANGES** **REQUESTED**, and block merging until changelog.tsx is updated.
- Once you push a commit updating changelog.tsx to your PR branch, the **CHANGES** **REQUESTED** label will automatically clear and the gate check will re-run.
- Pull requests left unfixed with **CHANGES** **REQUESTED** and no activity for 10 days are automatically closed (you are always welcome to reopen once the update is ready).

Submitting a Pull Request

## Create a new branch from main (e.g., fix/zip-validation or feat/shortcut-modal).

## Update changelog.tsx with your new release entry.
## Commit your changes with a clear, descriptive message.
## Open a pull request against main and reference any related issue (e.g., Fixes #12).
## Automated & Maintainer Review:
	• @coderabbitai will automatically post an AI code review on your PR.
	• PRs modifying sensitive files (such as .github/, configs, or external **NWS**/Open-Meteo endpoints) or exceeding **300** changed lines are automatically tagged with review-required (ai triggered) for closer maintainer inspection.
	• Note that merges to main automatically deploy to production (miweatherapp.lovable.app), so all required checks (pr-gate and CodeRabbit) and review conversations must be resolved before merging.

Reporting Bugs or Security Issues

- Bugs & Feature Requests: Open a standard GitHub Issue with clear steps to reproduce.
- Security Vulnerabilities: Please follow the private reporting instructions in **SECURITY**.md rather than opening a public issue.
