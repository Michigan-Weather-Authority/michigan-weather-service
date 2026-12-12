# Project rules
- Keep themes in the shared theme registry and semantic CSS tokens so all pages and favicon variants stay consistent.
- Use named CSS grid regions to organize the weather homepage without changing its data or notification behavior.
- Retired downloadable widget code stays removed; preserve its published URL with a permanent redirect to mobile release information.
- Self-account deletion takes its target exclusively from verified auth middleware, removes storage and non-cascading delivery logs before deleting the identity, and relies on existing foreign-key cascades for account records.
- Public information pages share a lightweight shell and per-page metadata; weather briefing reuses existing forecast data and browser speech without additional services.
- The homepage's personalized outlook is a named grid region separate from current conditions, with exactly one element assigned to that region so duplicate sections cannot overlap and block its controls.
- Normalize changelog single or multiple release tags in src/lib/changelog-status.ts, preserving scheduled rollout tags alongside additional tags so existing release history remains compatible.