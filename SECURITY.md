# Security Policy

## Supported Versions

MIWeather is a continuously deployed web application (`main` branch auto-deploys to `https://lovable.app`). Security updates are applied directly to the active production environment.

| Version / Branch | Supported |
| :--- | :--- |
| `main` (Live Production) | :white_check_mark: |
| Older commits / forks | :x: |

---

## Reporting a Vulnerability

The Michigan Weather Authority team takes the security of **MIWeather** (`michigan-weather-service`) seriously—especially given our role-gated dispatch systems (`/command`, `/management`), public alert issuance (EAS/NWS integrations), community storm reports, and user location/push notification data.

**Please do not report security vulnerabilities through public GitHub issues, pull requests, or community storm report submissions.**

### How to Report

1. **GitHub Private Vulnerability Reporting (Preferred):** Navigate to the **Security** tab of this repository (`Michigan-Weather-Authority/michigan-weather-service`) and click **"Report a vulnerability"** to open a confidential advisory.
2. **Direct Contact:** If private reporting is unavailable, contact the Michigan Weather Authority maintainers directly through our official organization profile (`@Michigan-Weather-Authority`).

### What to Include

To help us triage and resolve the issue quickly, please include:

* A clear description of the vulnerability and its potential impact.
* Step-by-step instructions or a proof-of-concept (PoC) to reproduce the issue.
* The affected route, component, or subsystem (e.g., `/command` role-gating, RLS policies, Supabase/Lovable Cloud edge functions, Hailey AI server functions, or file uploads in `/reports`).
* Any suggested remediation, if known.

### What to Expect

* **Acknowledgment:** We aim to acknowledge receipt of your report within **48 hours**.
* **Assessment & Updates:** We will investigate the issue, verify its severity, and provide status updates as we work on a fix.
* **Disclosure:** Please allow us reasonable time to patch the vulnerability in production before disclosing any details publicly. Once resolved, we will gladly credit your discovery if you wish.

---

## Scope & High-Priority Areas

We particularly welcome reports concerning:

* **Access Control & Privilege Escalation:** Bypassing database Row Level Security (RLS) or unauthorized access to `/command` or `/management` routes.
* **Alert Spoofing / Integrity:** Unauthorized issuance, modification, or spoofing of EAS, NWS, Outlook, or MIWeather Network alerts.
* **Server Functions & API Keys:** Exposure of Google Gemini API keys, Supabase service roles, or sensitive `.env` variables.
* **User Data & Uploads:** Unauthorized access to user geolocation data, push notification subscriptions, or malicious file uploads in the Spotter Network (`/reports`).
* **Cross-Site Scripting (XSS) & Injection:** Stored or reflected XSS in storm reports, alert markdown/polygons, or AI assistant (`Hailey`) outputs.

### Out of Scope

* Denial of Service (DoS/DDoS) attacks or automated volumetric stress testing against `miweatherapp.lovable.app` or upstream providers (NWS `api.weather.gov`, Open-Meteo, Google Gemini).
* Social engineering or phishing targeting Michigan Weather Authority staff or storm spotters.
* Issues in third-party dependencies that do not have a demonstrable security impact on MIWeather.

---

## Safe Harbor

We support good-faith security research. If you make a genuine effort to avoid privacy violations, data destruction, and disruption to live weather alerts or public safety information while testing, we will not pursue legal action against you.
