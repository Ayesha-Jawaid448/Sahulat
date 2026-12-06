# Sahulat Architecture

```mermaid
flowchart LR
  subgraph Client["Frontend: React + Vite + Tailwind"]
    UI[Pages: Customer / Provider / Admin]
    AX[Axios + JWT header]
    SC[socket.io-client]
  end
  subgraph Server["Backend: Node + Express"]
    MW[Middleware: JWT protect, role allow, ownership check]
    API[REST routes: auth, providers, bookings, wallet, notifications, admin]
    SIO[Socket.IO: JWT handshake, private room per user]
    UP[Multer: private document uploads]
  end
  DB[(MongoDB: users, services, bookings, booking history, payments, notifications, counters)]
  FS[(Disk: uploads/)]

  UI --> AX --> MW --> API --> DB
  SC <-- live events --> SIO
  API -- notify and emit --> SIO
  SIO --> DB
  API --> UP --> FS
```

## Request flow: one booking
1. Customer `POST /api/bookings` -> server checks role + verified provider -> saves booking + first history row.
2. Server stores a Notification for the provider and emits `job:new` to room `user:<providerId>`.
3. Provider moves status with `PATCH /api/bookings/:id/status` -> server validates the transition and ownership, appends history, emits `booking:status` to both users and stores a notification.
4. Customer pays with `POST /api/wallet/pay` (Idempotency-Key header) -> receipt page.
