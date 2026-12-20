<div align="center">

<img width="1920" height="1080" alt="Screenshot 2026-12-18 12 50 35 PM" src="https://github.com/user-attachments/assets/001b6fc4-ac3c-4be4-8d02-92a9c6e72e2e" />

# MIWeather

**Live weather intelligence, hyper-local alerts, and specialized storm tools for every community in Michigan.**  
*Powered by **Michigan Weather Authority** · 1,176 Michigan ZIP codes indexed*

<br />

<!-- Live Repo & Traffic Stats -->
![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/Michigan-Weather-Authority/michigan-weather-service/build.yml?logo=github&label=BUILD%20STATUS)
![GitHub commits since latest release (branch)](https://img.shields.io/github/commits-since/Michigan-Weather-Authority/michigan-weather-service/latest/main)
![GitHub License](https://img.shields.io/github/license/Michigan-Weather-Authority/michigan-weather-service)
[![Hyperping Status](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmiweather.hyperping.app%2Fapi%2Fstatus&query=%24.message&label=Status&color=059669&logo=statuspage&logoColor=white)](https://miweather.hyperping.app)
![GitHub top language](https://img.shields.io/github/languages/top/Michigan-Weather-Authority/michigan-weather-service)
![Static Badge](https://img.shields.io/badge/AI_Assistant-MIWeather_Assistant_(Gemini)-8e75b2?logo=googlegemini&logoColor=white)
![Static Badge](https://img.shields.io/badge/React-19-20232a?logo=react&logoColor=61dafb)
![Static Badge](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss&logoColor=white)
![Static Badge](https://img.shields.io/badge/PWA-Offline_Ready-16a34a?logo=pwa&logoColor=white)
![Static Badge](https://img.shields.io/badge/Built_with-Lovable-ff4d6d?logo=lovable&logoColor=white)
![Static Badge](https://img.shields.io/badge/Coverage-1%2C176_MI_ZIPs-0d9488?logo=googlemaps&logoColor=white)
![Static Badge](https://img.shields.io/badge/Telemetry-NWS_%252B_Open--Meteo-1d4ed8?logo=icloud&logoColor=white)
![Static Badge](https://img.shields.io/badge/TanStack_Start-v1-ff4154?logo=reactquery&logoColor=white)
![Static Badge](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Static Badge](https://img.shields.io/badge/Contributions-Pre--Approval_Required-f97316?logo=github&logoColor=white)
![Static Badge](https://img.shields.io/badge/Ski_Hub-Michigan_Resorts-6366f1?logo=alpine&logoColor=white)
![GitHub repo size](https://img.shields.io/github/repo-size/Michigan-Weather-Authority/michigan-weather-service)
![Github Prof Views](https://komarev.com/ghpvc/?username=404henryyynotfound)
![Static Badge](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Static Badge](https://img.shields.io/badge/Branding-All_Rights_Reserved-1e293b?logo=creativecommons&logoColor=white)
![GitHub language count](https://img.shields.io/github/languages/count/Michigan-Weather-Authority/michigan-weather-service)
![GitHub Pull Requests](https://img.shields.io/github/issues-pr/Michigan-Weather-Authority/michigan-weather-service)
![GitHub Issues](https://img.shields.io/github/issues/Michigan-Weather-Authority/michigan-weather-service)
![GitHub Issues](https://img.shields.io/github/issues-closed/Michigan-Weather-Authority/michigan-weather-service)
![Static Badge](https://img.shields.io/badge/Security-Private_Reporting-dc2626?logo=githubsponsors&logoColor=white)
![Static Badge](https://img.shields.io/badge/iOS_Android-Coming_Soon-f59e0b?logo=apple&logoColor=white)
![Static Badge](https://img.shields.io/badge/Database-PostgreSQL-4169e1?logo=postgresql&logoColor=white)
![Static Badge](https://img.shields.io/badge/ORM-Drizzle-c5f74f?logo=drizzle&logoColor=white)
![Static Badge](https://img.shields.io/badge/Package_Manager-Bun-fbf0df?logo=bun&logoColor=white)
![Static Badge](https://img.shields.io/badge/Code_Style-ESLint_Prettier-4b32c3?logo=eslint&logoColor=white)
![Static Badge](https://img.shields.io/badge/Notifications-Web_Push_Quiet_Hours-8b5cf6?logo=firebase&logoColor=yellow)
![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/Michigan-Weather-Authority/michigan-weather-service/pr-gate.yml?logo=github&label=PR%20Gate)

</div>

---

### 📡 System Telemetry & Operational Health

| Service / Monitor | Status | Telemetry |
| :--- | :--- | :--- |
| **All Systems (Hyperping)** | [![Hyperping Status](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmiweather.hyperping.app%2Fapi%2Fstatus&query=%24.message&label=System%20Status&color=059669&logo=statuspage&logoColor=white)](https://miweather.hyperping.app) | [Public Status Page](https://miweather.hyperping.app) |
| **Daily Data Backup CRON** | [![Daily Backup](https://github.com/Michigan-Weather-Authority/michigan-weather-service/actions/workflows/daily-backup.yml/badge.svg)](https://github.com/Michigan-Weather-Authority/michigan-weather-service/actions/workflows/daily-backup.yml) | Runs 12:00 AM EST (`0 5 * * *`) |
| **NWS Alert Sync CRON** | [![NWS Sync](https://github.com/Michigan-Weather-Authority/michigan-weather-service/actions/workflows/healthcheck.yml/badge.svg)](https://github.com/Michigan-Weather-Authority/michigan-weather-service/actions/workflows/healthcheck.yml) | Runs Hourly (`0 * * * *`) |

<!-- INCIDENTS:START -->
<!-- INCIDENTS:END -->

---

## Live App & Navigation

* **Live Production App:** [https://miweatherapp.lovable.app](https://miweatherapp.lovable.app)
* **Quick Keyboard Shortcuts:** `R` Satellite · `A` Active Alerts · `F` Forecasts · `S` Settings
* **Coverage:** All **1,176 Michigan ZIP codes** (`48001`–`49971`) + Great Lakes offshore marine zones

---

## What It Does

* **MIWeather Assistant (`/ai`)** — Conversational AI weather assistant powered by Google Gemini for Michigan forecast breakdowns, lake-effect interpretations, and personalized onboarding.
* **Role-Driven Dashboards** — Tailored metric cards and danger thresholds based on user roles:
  * **Agriculture:** Growing Degree Days (GDD), frost risk clocks, agricultural spray windows (wind & rain).
  * **Commuter:** Flash-freeze probability, bridge icing index, rush-hour road temperature alerts.
  * **Marine:** Great Lakes wave heights, sustained knots, gale warnings, and small-craft advisories.
  * **Outdoor:** Running/hiking comfort index, AQI, UV index, and trail condition estimates.
  * **Parent:** Morning bus-stop temperatures, wind chill guidance, and school coat advisories.
  * **Storm Spotter:** Convective parameters, SPC thunderstorm probabilities, and rapid report submission.
* **Great Lakes Marine Hub (`/great-lakes`)** — Dedicated marine telemetry for Lake Superior, Lake Michigan, Lake Huron, Lake Erie, and Lake St. Clair with water temperatures, wave heights, and marine zone alerts.
* **All-Michigan Snow Day Calculator (`/snow`)** — Calibrated school closure probabilities supporting every Michigan ZIP code (`48001`–`49971`), weighted by regional resilience (U.P., Northern Lower, West Michigan, Mid-Michigan, Metro Detroit).
* **Ski & Winter Sports Hub (`/snow-report`)** — Live trail status, base depths, powder alerts, and localized forecasts for Michigan ski resorts.
* **Aviation Weather (`/aviation`)** — Statewide airport METAR/TAF observations, flight categories, ceiling heights, and runway wind components.
* **Multi-Tier Alert System & Interactive Map** — Unified visualization of:
  * Official National Weather Service (NWS) warnings, watches, and advisories.
  * Emergency Alert System (EAS) alerts.
  * MIWeather Network Notifications.
  * **Outlooks:** Categorized risk outlooks (Severe, Winter, Lake-Effect Snow, Flood, Heat, Marine, Fire).
  * **Forecast Products:** Specialized zone discussions, lake-effect timing, and weekend outlooks.
  * Severity color-coding with distinct offshore marine zone polygon rendering.
* **Spotter Network (`/reports`)** — Community storm reports with geotagged photo uploads, credibility badges, and staff review tools.
* **Role-Gated Command Console (`/command`)** — Secure, database role-gated dispatch console for staff:
  * Manual, EAS, Outlook, and Forecast issuance.
  * Marine zone and county multi-targeting.
  * Interactive polygon drawing and alert scheduling.
* **Management Portal (`/management`)** — Real-time site status banners, incident alerts, and operational toggles.
* **Public Status & Telemetry (`/status`)** — Independent status gateway routed to Hyperping for live uptime and monitor telemetry.
* **Documentation & Support (`/docs`)** — User guides, glossary, alert category explanations, and support resources.
* **Beta Tester Program (`/beta`)** — Application portal for MIWeather Certified Build Testers across Public, Closed, and Alpha channels.
* **Customization & Themes** — Native MIWeather theme (lake teal, signal coral, graphite dark mode) with dynamic cloud-and-lightning SVG favicons and push quiet hours.
* **Offline-Ready PWA** — Fully installable progressive web app with background push notifications and an emergency offline survival guide when connection drops.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | TanStack Start v1 (Full-stack React 19, Vite 7) with server functions |
| **Styling** | Tailwind CSS v4 with semantic design tokens |
| **Backend & Auth** | Lovable Cloud (PostgreSQL database, Row Level Security, user auth, storage, push delivery) |
| **AI Engine** | Google Gemini Flash Lite via secure server functions |
| **Weather Telemetry** | National Weather Service (`api.weather.gov`) & Open-Meteo |

---

## Development & Community Policies

Built with **Lovable** — changes in the editor sync to this repository, and pushes to `main` deploy live.

* **Contributing:** See [CONTRIBUTING.md](CONTRIBUTING.md).
* **Security:** Report vulnerabilities privately via [SECURITY.md](SECURITY.md).
* **Support & Disclaimers:** Need help or want to report a bug? See [SUPPORT.md](SUPPORT.md).
* **Code of Conduct:** Please review our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
* **MIWeather Transition:** For transition guidelines and changes, visit our [Project MIWeather.md](ProjectMIWeather.md) file.

---

<div align="center">
  <sub>© 2026 MIWeather · Part of Michigan Weather Authority. Unofficial · Powered by NWS + Open-Meteo.</sub>
</div>
