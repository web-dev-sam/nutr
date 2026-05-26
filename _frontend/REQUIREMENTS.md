# Nutr — Requirements Backlog

> Nutrition tracking PWA. Mobile-first. Local storage only, no login.

## Core Philosophy

**Ultra-minimalism.** Reduce visual noise to the absolute minimum. Every element on screen must earn its place. Reduce the number of interactions required to log an entry — the fewer taps, the better. When in doubt, cut.

---

## 1. Food Entry Logging

**REQ-01** User can add a food item with:
- Name
- Amount eaten in grams
- Protein per 100g (required)
- Calories per 100g (optional, defaults to 0)
- Fiber per 100g (optional, defaults to 0)

**REQ-02** Amount field accepts math expressions (e.g. `250+50`). The resolved result is shown while editing.

**REQ-03** User can edit an existing food entry after logging it.

**REQ-04** User can delete a food entry.

**REQ-05** User can quickly clear the entry form. Mechanism is open for the designer.

---

## 2. Barcode Scanner

**REQ-07** User can scan a product barcode using the rear device camera.

**REQ-08** Supported formats: EAN-13, EAN-8, UPC-A, UPC-E, Code-128, Code-39, QR codes.

**REQ-09** On a successful scan, the app fetches nutritional data automatically and extracts: product name, brand, protein per 100g, kcal per 100g, and fiber per 100g.

**REQ-10** Fetched data auto-populates the food entry form. The user can edit any field before saving.

**REQ-11** Successful lookups are cached locally for 30 days. A cached result is served instantly without a network call.

**REQ-12** App shows a loading indicator while fetching product data.

**REQ-13** If the barcode is not found or the fetch fails, the app shows an error and lets the user try again or enter data manually.

---

## 3. Food Suggestions / Autocomplete

**REQ-14** While typing a food name, the app shows autocomplete suggestions from:
- The user's own past entries (prioritized by recency)
- A built-in database of common foods

**REQ-15** Selecting a suggestion fills in all nutritional fields automatically.

**REQ-17** Exact name matches are ranked above partial matches.

---

## 4. Daily Stats Dashboard

**REQ-19** Main dashboard shows for the current day:
- Protein vs daily goal — primary metric
- Fiber vs daily goal — primary metric
- Calories vs TDEE — secondary metric

---

## 5. Editable Goals

**REQ-23** User can edit the protein goal.

**REQ-24** User can edit the fiber goal.

**REQ-25** Protein goal defaults to a calculated value based on the user's profile (see REQ-34).

**REQ-26** Fiber goal defaults to 25g (WHO recommendation).

---

## 6. Groups (Batch / Recipe)

**REQ-27** User can select 2 or more closed Log Entries and create a Group from them. Open container entries cannot be added to a Group.

**REQ-28** A Group has a name and stores a weighted-average of nutritional values per 100g across its member entries, plus the total batch weight (sum of member amounts). The Group itself does not contribute to any day's totals.

**REQ-29** A Group is active for 7 days from creation. After expiry it becomes read-only.

**REQ-30** While a Group is active, the user can log a Portion Log Entry against it on any day by entering a percentage consumed:
- `0 < x ≤ 1` → decimal (0.5 = 50%, 1.0 = 100%)
- `x > 1` → direct percentage (50 = 50%, 100 = 100%)
- `x ≤ 0` → blocked
- The interpreted percentage is visible while entering
- The remaining unconsumed percentage is shown while entering
- Exceeding 100% cumulative triggers a warning but is not blocked

**REQ-31a** Portion Log Entries are independent once created — editing or deleting the source Group does not affect them.

**REQ-31b** A Group can be deleted at any time. Existing Portion Log Entries from it are unaffected.

---

## 7. Date Navigation

**REQ-32** App displays the current date with smart formatting (Today / Yesterday / date string).

**REQ-33** User can navigate to the previous or next day.

**REQ-34a** A shortcut exists to jump back to today.

---

## 8. User Profile & Auto-calculated Goals

**REQ-34** On first launch the user completes a one-time profile setup before accessing the app. The profile is editable at any time from settings. It stores:
- Weight (kg)
- Height (cm)
- Age
- Gender (continuous scale, female → male)
- Activity level (sedentary → very active)
- Fitness goal (cardio → bulking)

**REQ-35** App calculates BMR, PAL, and TDEE from profile data.

**REQ-36** App calculates protein goal:
- Cardio range: 1.0–1.4g per kg bodyweight
- Bulking range: 1.6–2.4g per kg bodyweight
- Adjusted downward for users aged 65+

---

## 9. Container Weight Tracking

**REQ-41** User can log a food item in "container mode" by entering a start weight (g) and, later, an end weight (g).

**REQ-42** The consumed amount is calculated as `start weight − end weight`.

**REQ-43** While only a start weight has been entered (no end weight yet), the item contributes 0 kcal, 0 protein, 0 fiber to the day's totals. It is shown in the food list with a pending indicator and tracked as "open".

**REQ-44** Once the end weight is entered, the item is "closed" and the consumed amount is calculated and added to the day's totals.

**REQ-45** Both start and end weight are stored so the calculation can be audited or corrected later.

**REQ-46** When creating a new container entry for a food, if a closed container entry for the same food exists within the last 7 days, the start weight is auto-filled with that entry's end weight.

**REQ-47** Auto-filled start weight is clearly indicated so the user knows it was pre-populated.

**REQ-48** Only one open container entry per food is allowed at a time. Attempting to open a second shows a warning and is blocked until the existing one is closed.

---

## 10. Data Persistence

**REQ-49** All data (food entries, goals, profile) is stored locally on the device. No account or internet connection required after initial setup.

**REQ-50** Barcode nutrition data is cached locally for 30 days.

---

## 11. Navigation

**REQ-51** The app has two primary concerns: viewing daily stats (Overview) and logging food (Entry).

> **Open design problem:** how these two concerns are laid out and navigated between is open. The designer should propose the layout and navigation model.

**REQ-52** Food items support a delete action.

**REQ-53** Food items support an edit action (and an ungroup action if the item is a Group).

**REQ-54** The user can navigate to the previous or next day.

> **Open design problem:** delete, edit, and day-navigation actions currently conflict as swipe gestures on mobile. The designer should propose an interaction model that resolves this.

---

## 12. PWA / Mobile

**REQ-55** App is installable as a PWA (home screen icon, full-screen, offline-capable shell).

**REQ-56** UI adapts when the mobile keyboard opens.

**REQ-57** All interactions are touch-optimized.

---

## UI Suggestions

> These are interaction patterns from the current implementation offered as starting points — not requirements. The designer should feel free to replace any of them.

- **Food entry delete:** swipe left on a list item
- **Food entry edit:** swipe right on a list item
- **Day navigation:** horizontal swipe on the main view
- **Overview / Entry toggle:** double-tap on an empty area
- **Jump to today:** tap the date display
- **Edit goal:** tap the goal number to edit it inline
- **Group percentage input:** show the interpreted percentage subtly next to the input while typing (e.g. typing `0.8` shows `80%`)
- **Dashboard hierarchy:** protein and fiber as large hero numbers; calories smaller beneath them

---

## Tech Notes

> Implementation details for developers. Not relevant to design.

- **Barcode detection:** uses native `BarcodeDetector` API (Chrome/Edge); falls back to ZXing library for Safari/Firefox.
- **Barcode data source:** Open Food Facts API v2 — `world.openfoodfacts.org/api/v2/product/{barcode}.json`
- **Barcode cache key:** `nutr-barcode-cache` in LocalStorage
- **Food database:** static bundled TypeScript file, ~11k entries (`src/utils/fooditems.ts`)
- **Gender BMR interpolation:** linearly interpolates between female and male Mifflin-St Jeor constants based on the gender slider position (0 = female, 1 = male)
- **Storage:** LocalStorage via VueUse `useLocalStorage`
