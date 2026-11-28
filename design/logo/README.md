# Nutr logo: Dew

A droplet leaning 16° forward, split by an S-curved midrib that turns its left half into a leaf: what you
drink and what you eat, in one form. The S makes the split read as a twisting ribbon rather than a hard cut.

| File | Use |
| --- | --- |
| `mark.svg` | The mark alone, transparent background |
| `app-icon.svg` | The mark on the rounded tile; also `public/favicon.svg` |
| `app-icon-maskable.svg` | Full-bleed square for OS-masked icons (maskable PWA, apple-touch-icon) |
| `mono.svg` | Single colour (`#161619`) |
| `lockup.svg` | Mark and the `nutr` wordmark, horizontal |

## Colours

| Token | Value | Source |
| --- | --- | --- |
| Accent | `#3665e4` | `oklch(0.55 0.2 265)`, the UI `--primary` |
| Foreground (mono, wordmark) | `#161619` | `oklch(0.2 0.006 285)` |
| Tint on light backgrounds | `#a8c4ff` | `oklch(0.82 0.09 265)` |
| Tint on the accent tile | `#b8cefd` | `oklch(0.85 0.07 265)` |

## Construction

- **Mark**: a drop outline of two cubics into a 150 u radius bulb. The midrib is two cubics leaving the
  shared tip and landing on the bulb ±4.5° apart, so the gap tapers from nothing at the tip to about 23 u at
  the base. Two closed paths: tint (leaf half) and accent (drop half). The rotation is baked into the
  coordinates. It is placed at the midpoint between its bounding-box centre and its area centroid, so the
  heavy bulb does not pull it off centre.
- **Tile**: 512 × 512 squircle of four straight edges and four cubic corners, iOS-style; the mark sits at
  `scale(0.75)` about the centre, inside the central 70 % and the 40 % radius maskable safe circle.
- **Wordmark `nutr`**: monoline stroked paths following Lexend Deca's geometry (x-height 176 u, stroke 32 u),
  independent of installed fonts.

## Exporting the PWA icons

From the repository root:

```sh
rsvg-convert -w 512 design/logo/app-icon.svg -o public/icon512_rounded.png
rsvg-convert -w 192 design/logo/app-icon.svg -o public/pwa-192x192.png
rsvg-convert -w 512 design/logo/app-icon-maskable.svg -o public/icon512_maskable.png
rsvg-convert -w 180 design/logo/app-icon-maskable.svg -o public/apple-touch-icon.png
rsvg-convert -w 32 design/logo/app-icon.svg -o public/favicon-32x32.png
rsvg-convert -w 16 design/logo/app-icon.svg -o public/favicon-16x16.png
magick public/favicon-16x16.png public/favicon-32x32.png public/favicon.ico
cp design/logo/app-icon.svg public/favicon.svg
```
