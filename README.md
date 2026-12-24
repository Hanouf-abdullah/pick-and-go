# Pick & Go

Pre-order app for Umm Al-Qura University cafeterias (HCI 2011, Group 9).


website: https://pick-and-go-team.vercel.app \
Live Dashboard: https://pickgo-dashboard.vercel.app

## Demo behaviour

- **Firestore + local backup.** Users, orders and points are stored in Firebase Firestore (set the `NEXT_PUBLIC_FIREBASE_*` variables, see `.env.example`). The browser's local storage stays as a backup, and the app keeps working on it if Firestore can't be reached. Without the variables the app runs on local storage only.
- **Login:** any well-formed email and any password of 6+ characters.
- **Email verification code:** `1234`.
- **Payments are simulated.** A checkbox on the payment screen forces a failure to show the retry path.
- **Order tracking runs 12x faster** than real time (`DEMO_SPEED` in `src/lib/constants.ts`).
- **"Order ready" notification** is an in-app banner, not a real push notification.

## Screens

| Route | Screen |
| --- | --- |
| `/`, `/login`, `/register`, `/verify` | Splash and sign-in (Task 1) |
| `/home`, `/cafeteria/[id]`, `/item/[id]`, `/cart` | Ordering (Task 2) |
| `/checkout`, `/payment`, `/confirmation/[id]` | Payment (Task 3) |
| `/orders`, `/orders/[id]` | Current and previous orders (Tasks 4 and 5) |
| `/rewards`, `/profile` | Loyalty points and profile |

## Security limits

This is a front-end demo with no server. Login, verification and payment are
simulated, and data in the browser can be edited by its owner. Do not enter a
real password or real personal data.



- Phase 3 adaptive UX: error and hesitation sensing, form simplification, friction log, automatic high-contrast mode.
- Deployment, prompt log and HCI mapping table.
- Live status indicator on the confirmation screen (Phase 2).
- Real push notifications and real food photos.
