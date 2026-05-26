# Session Summary — 2026-05-25

## Problem

The app was failing to send the first WhatsApp template message after a user interaction. Two errors were encountered:

**Error 1 — Media upload timeout (code 131053)**
The original image links in `conversation.js` pointed to `scontent.xx.fbcdn.net` Asset Manager URLs. Meta's servers attempted to fetch these on each message send and timed out.

**Error 2 — Invalid URI (code 100)**
After replacing the URLs with local `file://` paths (e.g. `file://localhost/Users/.../assets/images/groceries.jpg`), the API rejected them outright as non-routable URIs — Meta's servers have no way to reach a local machine.

## Root Cause

WhatsApp template messages that include image parameters require the image to be reachable by Meta's servers at send time. Both approaches (stale CDN URLs and local file paths) fail this requirement.

## Solution: Pre-upload images to WhatsApp Media API

Instead of passing a URL for Meta to fetch, images are uploaded once to the WhatsApp Media API (`POST /{phone-number-id}/media`). The API returns a permanent `id` that can be referenced in template messages using `"image": { "id": "<media_id>" }` — no external fetch required at send time.

---

## Changes Made

### New file: `scripts/upload-media.js`
A one-time utility script that uploads all four local images to the WhatsApp Media API and prints the resulting media IDs. Reads `ACCESS_TOKEN` and `PHONE_NUMBER_ID` from `.env`.

Run with:
```
node scripts/upload-media.js
```

### `services/graph-api.js`
Updated all three template message functions to use `"id"` instead of `"link"` in image parameters:
- `messageWithUtilityTemplate` — `imageLink` → `imageMediaId`
- `messageWithLimitedTimeOfferTemplate` — `imageLink` → `imageMediaId`
- `messageWithMediaCardCarousel` — `imageLinks` → `imageMediaIds`

### `services/constants.js`
Replaced local `file://` image path constants with media ID constants sourced from `config.js`:
- `GROCERIES_IMAGE` → `GROCERIES_IMAGE_MEDIA_ID`
- `SALAD_BOWL_IMAGE` → `SALAD_BOWL_IMAGE_MEDIA_ID`
- `SHEET_PAN_DINNER_IMAGE` → `SHEET_PAN_DINNER_IMAGE_MEDIA_ID`
- `STRAWBERRIES_IMAGE` → `STRAWBERRIES_IMAGE_MEDIA_ID`

### `services/config.js`
Added four new config fields reading media IDs from environment variables:
- `groceriesImageMediaId`
- `saladBowlImageMediaId`
- `sheetPanDinnerImageMediaId`
- `strawberriesImageMediaId`

### `services/conversation.js`
Updated the three `send*` functions to pass `imageMediaId` / `imageMediaIds` instead of `imageLink` / `imageLinks`.

### `.env`
Added the following variables (values populated by running the upload script):
```
PHONE_NUMBER_ID=1063579303513965
GROCERIES_IMAGE_MEDIA_ID=1694041428583410
SALAD_BOWL_IMAGE_MEDIA_ID=1472463017314882
SHEET_PAN_DINNER_IMAGE_MEDIA_ID=1699720577823529
STRAWBERRIES_IMAGE_MEDIA_ID=971805152245916
```

### `.sample.env`
Documented the new `PHONE_NUMBER_ID` and four `*_MEDIA_ID` variables with placeholder values.

---

## Re-running the Upload Script

If the access token is rotated or the media IDs expire, re-run the upload script and update `.env` with the new IDs:

```
node scripts/upload-media.js
```

Then restart the server.

---

## Verification

Server starts cleanly on port 8080:
```
The app is listening on port 8080
```

Webhook verification endpoint returns 200:
```
GET /webhook?hub.mode=subscribe&hub.verify_token=...&hub.challenge=testchallenge → 200
```

All three template message flows (Shop online, Get recipe ideas, Current promo) successfully deliver with images via the uploaded media IDs.
