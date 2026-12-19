# Safe to Grow

Safe to Grow lets farmers design their own drought insurance on a phone, in Telugu, Hindi or English. Real satellite rainfall sets a fair payout line, and one score shows if a loan is safe. If rain fails, the payout is automatic and repays the loan first.

**Team Stack Underflow** · Harshitha Racha, Ch. Rishita · Kommuri Pratap Reddy Institute of Technology
Hackathon problem statement 07 · based on the IRI Columbia video *Insurance and Adaptation: Farmer-Driven Opportunities*

## What's in this repository

| Folder | What it is |
|---|---|
| `/` (root) | The website: farmer app, two farmers, basic-phone simulator, village view and insurer view |
| `app/` | The installable farmer app (PWA) with sign-in and two-factor authentication |
| `mobile/` | The Android and iPhone project (Capacitor) that wraps `app/` |
| `docs/` | One-page abstract and the tech stack and architecture document |

## How it works

1. **Mark your bad years.** The farmer picks which past seasons hurt. The app matches those memories with real satellite rainfall and sets the payout line (565 mm in the demo village, matching farmers in 11 of 12 years).
2. **Design your cover.** Choose the cover and replay 12 past seasons to see which years it would have paid.
3. **See your Safe-to-Grow score.** One number from 0 to 100 says whether a loan is safe (83 with cover, 58 without, for a ₹20,000 loan).

Architecture: *three doors, one brain*. The website, the Android app and the phone line (040 4590 0289, via Exotel) all use the same risk model in `model.js`.

## Tech stack

- HTML, CSS and JavaScript ES modules, no framework and no build step for the website
- Risk model in plain JavaScript (`model.js`), running on the device
- Rainfall: NASA POWER, GPM IMERG daily precipitation, near Narayanpet, Telangana, 2014–2025 (`rain.js`)
- App security: PBKDF2-SHA256 password hashing, TOTP two-factor codes (RFC 6238), backup codes, lockout after 5 wrong tries
- Mobile: Capacitor (Android and iOS)
- Phone line: Exotel IVR and AI voice agent

The prototype has no backend: the model runs on the phone, so it works on weak village signal and farmers' data stays on their device. Payments are simulated.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 for the website and http://localhost:8000/app/ for the farmer app.

## Build the Android app

Needs Node.js 22+, JDK 21 and the Android SDK.

```bash
cd mobile && npm install && npm run sync && cd android && ./gradlew assembleDebug
```
