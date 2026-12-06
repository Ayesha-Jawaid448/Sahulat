# Sahulat: Services Platform (MERN + Socket.IO)

Customers book home and health services, providers manage jobs in real time, admins run the marketplace.
Every sensitive action is checked on the **server** by role and ownership.

## AI tools declaration
This project was built with the help of GitHub Copilot as an AI coding assistant. I reviewed the code and can explain it.

## Run it

**Requirements:** Node 18+, MongoDB running locally (or an Atlas URI).

```bash
# 1. API
cd server
cp .env.example .env      # set MONGO_URI and JWT_SECRET
npm install
npm run seed              # clears app collections, then creates demo users/services/bookings
npm run dev               # http://localhost:5000

# 2. Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Seeded users

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@sahulat.pk | Admin@123 |
| Customer | customer@sahulat.pk | Customer@123 (wallet Rs 8,000) |
| Customer | customer2@sahulat.pk | Customer@123 |
| Provider (verified, Home Services) | provider@sahulat.pk | Provider@123 |
| Provider (verified, Health) | provider2@sahulat.pk | Provider@123 |
| Provider (**pending**, Tutoring) | provider3@sahulat.pk | Provider@123 |
| Provider (verified, Home Services) | provider4@sahulat.pk | Provider@123 |

Admin sign-up on the register page needs the invite code from `.env` (`ADMIN_INVITE_CODE`).
The seed command refuses non-local MongoDB URIs unless `ALLOW_SEED_WIPE=true` is explicitly set. Only enable that for a disposable database; seeding deletes existing app data.

## Where each core task lives

| Task | Where |
| --- | --- |
| 1. Auth and RBAC | `server/src/routes/auth.js`, `server/src/middleware/auth.js` (`protect`, `allow`, `canAccessBooking`) |
| 2. Provider management | `server/src/routes/providers.js`, `server/src/middleware/upload.js` |
| 3. Booking lifecycle | `server/src/routes/bookings.js`, `models/BookingHistory.js` (append-only) |
| 4. Real-time | `server/src/utils/socket.js`, `utils/notify.js`, `routes/notifications.js` |
| 5. Wallet payment | `server/src/routes/wallet.js` |
| 6. Admin dashboard | `server/src/routes/admin.js`, `client/src/pages/admin/` |

## How the important parts work

- **Passwords:** hashed with bcrypt (10 rounds). Never returned by the API.
- **JWT + RBAC:** `protect` verifies the token and loads the user from the database; `allow('role')` blocks other roles; booking routes also check that the booking belongs to the user (customer, assigned provider, or admin).
- **Admin invite code:** registering as admin fails with 403 unless the code matches `ADMIN_INVITE_CODE`.
- **Tracking number:** `SH-<year>-0001`, generated from an atomic counter.
- **Status rules:** Requested -> Accepted -> On the way -> In Progress -> Completed. Cancelled is possible from Requested or Accepted. Customers can only cancel; providers move the status; admins view only.
- **History never editable:** `BookingHistory` is a separate collection and its model throws on any update or delete; the API has no edit route.
- **Sockets:** the handshake needs a valid JWT. Each user joins a private room, so events only reach the right person. Events: `job:new`, `booking:status`, `notification`. Notifications are also saved in MongoDB (unread count, mark one / all as read).
- **Wallet idempotency:** `POST /api/wallet/pay` needs an `Idempotency-Key` header. A unique index on `(user, idempotencyKey)` means a retry returns the first result and never charges twice. Debit is atomic (`balance >= price`), and the booking can only flip `paid` false -> true once, so even a different key cannot double charge. Cancelling a paid booking refunds the wallet.
- **Uploads:** Multer, PDF/PNG/JPG, max 5 MB, 3 files. Files are stored privately; only the owner or an admin can open them.

## Demo script (one booking, request to completion)
1. Window A: log in as `customer@sahulat.pk`. Window B (private tab): log in as `provider@sahulat.pk`.
2. A: Book a service -> Electrician visit -> Usman -> fill details -> confirm. B gets an instant alert.
3. B: Accept job -> I am on the way -> Start work -> Mark completed. A sees every change live.
4. A: Pay from wallet -> View receipt. Click Pay twice quickly: only one charge.
5. Admin: Dashboard shows the numbers; Providers tab verifies `provider3@sahulat.pk`.

## Known limits (honest notes)
- Wallet top-up is a simulated button, no real payment gateway.
- Uploads are stored on local disk (not Cloudinary).
- No automated tests; tested by hand with the Postman collection and the UI.
