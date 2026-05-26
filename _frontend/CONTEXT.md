# Nutr — Domain Glossary

## Core Philosophy
Ultra-minimalism. Reduce visual noise to the absolute minimum. Reduce interactions required to log an entry. Every UI element must earn its place. When in doubt, cut.

## Food Definition
A reusable record of a food's name and its nutritional values per 100g (protein, kcal, fiber, saturated fats, sugars, salt). Not tied to any date or amount. Sourced from user history, the built-in database, or a barcode scan.

## Food Suggestion Sources
Autocomplete draws from three sources, merged and ranked:
1. Built-in static food database (bundled, ~11k entries, offline)
2. User's past Log Entries (prioritized by recency)
3. Barcode-scanned Food Definitions cached locally

## Gender Scale
The user profile gender field is a continuous linear slider from female (0) to male (1). The BMR formula linearly interpolates between the female and male Mifflin-St Jeor constants based on the slider position.

## Live Input Preview
While a user edits any field that accepts computed input, the resolved value is shown subtly inline:
- **Amount field** (grams): math expression `250+50` shows `300g` while typing
- **Group portion field** (percentage): `0.8` shows `80%` while typing

## Group
A named recipe/batch of Log Entries. The Group itself **does not contribute to any day's totals** — it is a standing object, not a daily log. The Group computes a **weighted-average** of nutritional values per 100g across its members and tracks the total batch weight (sum of member amounts).

**Lifespan:** 7 days from creation. After that the Group expires and can no longer be portioned against.

**Portion Log Entry:** the user logs consumption from a Group by creating a Portion Log Entry on a specific day, entering a percentage of the Group consumed. That percentage × the Group's total nutrition is added to that day's totals.

**Percentage input rules:**
- `0 < x ≤ 1` → decimal fraction (0.5 = 50%, 1.0 = 100%)
- `x > 1` → direct percentage (50 = 50%, 100 = 100%)
- `x ≤ 0` → blocked
- While typing, the interpreted percentage is shown subtly inline (e.g. typing `0.8` shows `80%`)
- While entering a portion, the remaining unconsumed percentage is shown (e.g. "32% remaining")
- Exceeding 100% total is allowed but triggers a warning — not a hard block

**Group membership constraint:** only closed Log Entries can be added to a Group. Open container entries (missing `endWeight`) cannot be grouped — the amount is undefined so weighted-average math is impossible.

**Group expiry:** Groups expire after 7 days. Full consumption (cumulative 100%) does not auto-expire the Group — the 7-day lifespan is the only expiry mechanism.

**Group independence:** Portion Log Entries created from a Group are fully independent once created. Editing or deleting the Group (e.g. renaming it) has no effect on existing Portion Log Entries. Their baked-in nutritional values are permanent. Deleting a Group does not remove past Portion Log Entries.

## Log Entry
A dated record of a specific amount of a food eaten on a specific day. References a Food Definition for nutritional values. The amount (in grams) determines the actual nutrients contributed to that day's totals.

Has a **type**:
- `basic` — amount entered directly by the user
- `container` — amount derived from `startWeight − endWeight`; entry is **open** while `endWeight` is null, **closed** once both weights are set

**Container auto-fill rule:** when creating a new container Log Entry, the app looks up the most recent *closed* container entry with the same Food Definition name. If that entry is within 7 days, its `endWeight` is pre-filled as the new `startWeight`. Beyond 7 days, no auto-fill.

**Open container constraint:** only one open container entry per Food Definition name is allowed at a time. Attempting to open a second one shows a warning and blocks creation until the existing open entry is closed.
