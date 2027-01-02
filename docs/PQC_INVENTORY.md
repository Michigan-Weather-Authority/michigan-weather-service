# MIWeather Cryptographic & PQC Inventory

Last audited: January 2, 2027  
Target completion: March 15, 2027

## App-controlled cryptography

| Location | Algorithm | Purpose | PQC Status | Action |
| --- | --- | --- | --- | --- |
| `src/lib/web-push.server.ts` | ECDSA P-256 (ES256 / VAPID) | Signs Web Push requests to browser push services | Spec-mandated | Monitor RFC / browser Web Push standard updates; do not replace unilaterally or push breaks. |
| `src/lib/web-push.server.ts` | ECDH P-256 + HKDF-SHA256 + AES-128-GCM | Encrypts Web Push notification payloads | Spec-mandated | Monitor RFC / browser Web Push standard updates. |
| `src/lib/command-gate.functions.ts` | SHA-256 | Constant-time digest comparison | Quantum-safe (128-bit collision resistance) | No change needed. |

## Hosting-managed TLS (`miweatherapp.lovable.app`)

- **Key exchange:** TLS 1.3 with hybrid `X25519MLKEM768` (active)
- **Cipher:** `TLS_AES_256_GCM_SHA384` (active)
- **Current leaf certificate:** ECDSA P-256, issued by Google Trust Services (`WE1`), expires **March 9, 2027**
- **Action:** Monitored via Hyperping SSL expiry alert (14 days prior); verify key type on renewal.

## External HTTPS services audited (Jan 2, 2027)

- **13 / 19** negotiate TLS 1.3 + `X25519MLKEM768`
- **6 / 19** use TLS 1.3 without `X25519MLKEM768` yet (`www.ncei.noaa.gov`, `api.open-meteo.com`, `geocoding-api.open-meteo.com`, `air-quality-api.open-meteo.com`, `archive-api.open-meteo.com`, `map.blitzortung.org`)
- **6 / 19** currently serve ECDSA P-256 certificates (`miweatherapp.lovable.app`, `www.rainviewer.com`, `archive-api.open-meteo.com`, `embed.tawk.to`, `ai.gateway.lovable.dev`, `generativelanguage.googleapis.com`)
