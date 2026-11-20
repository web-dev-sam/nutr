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
A named recipe/batch of Log Entries. The Group itself **does not contribute to any day's totals** — it is a standing object, not a daily log. The Group stores a copy of its member entries (name, amount, nutritional values per 100g); the batch weight is the sum of member amounts.

**Lifespan:** 7 days from creation. After that the Group expires and can no longer be portioned against.

**Portion Log Entry:** the user logs consumption from a Group on a specific day by entering a percentage of the Group consumed. Each member is added to that day as its own Log Entry, its amount scaled by that percentage — the Group is never logged as a single combined entry. Consumed share of a Group = logged member weight ÷ batch weight.

**Percentage input rules:**
- `0 < x ≤ 1` → decimal fraction (0.5 = 50%, 1.0 = 100%)
- `x > 1` → direct percentage (50 = 50%, 100 = 100%)
- `x ≤ 0` → blocked
- While typing, the interpreted percentage is shown subtly inline (e.g. typing `0.8` shows `80%`)
- Exceeding 100% total is allowed but triggers a warning — not a hard block

**Group expiry:** Groups expire after 7 days. Full consumption (cumulative 100%) does not auto-expire the Group — the 7-day lifespan is the only expiry mechanism.

**Group independence:** Portion Log Entries created from a Group are fully independent once created. Editing or deleting the Group (e.g. renaming it) has no effect on existing Portion Log Entries. Their baked-in nutritional values are permanent. Deleting a Group does not remove past Portion Log Entries.

## Log Entry
A dated record of a specific amount of a food eaten on a specific day. References a Food Definition for nutritional values. The amount (in grams) determines the actual nutrients contributed to that day's totals.

**Meal:** every Log Entry belongs to one of `breakfast`, `lunch`, `dinner`, `snack`, chosen in the add/edit form with a single tap. The form preselects by time of day (breakfast 04:00–10:59, lunch 11:00–16:59, dinner otherwise; snack is never preselected). Entries without a stored meal (older entries, portions) fall back to that time rule using their creation time. The log shows one section per meal in that fixed order.
